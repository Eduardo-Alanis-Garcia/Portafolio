const contact = {
  email: "eag.eleven1@gmail.com",
  phone: "+52 55 1181 6240",
  whatsappMessage: "Me interesaría…",
  github: "https://github.com/Eduardo-Alanis-Garcia",
  linkedin: "https://www.linkedin.com/in/eduardo-alanis-garcia"
};

const planningUnit = "Unidad de Planeación y Prospectiva del Gobierno del Estado de Hidalgo";
const uaeh = "Universidad Autónoma del Estado de Hidalgo (UAEH)";

// En ambas listas, los registros se muestran del más reciente al más antiguo.
// Omite end si el empleo o los estudios siguen en curso.
const milestones = [
  {
    start: "Agosto de 2026",
    type: "Formación",
    title: "Maestría en Ciencia de Datos e Información",
    institution: "Centro de Investigación e Innovación en Tecnologías de la Información y Comunicación (INFOTEC)"
  },
  {
    start: "Octubre de 2025",
    type: "Experiencia",
    title: "Supervisor/Analista",
    institution: planningUnit
  },
  {
    start: "Junio de 2024",
    end: "Septiembre de 2025",
    type: "Experiencia",
    title: "Servicio Social, Prácticas Profesionales y Transformando con la Juventud",
    institution: planningUnit
  },
  {
    start: "Agosto de 2020",
    end: "Mayo de 2025",
    type: "Formación",
    title: "Licenciatura en Matemáticas Aplicadas",
    institution: uaeh,
    description: "Énfasis en Ciencias Computacionales.",
    license: "15185650"
  }
];

const academicActivities = [
  {
    period: "Agosto de 2025",
    title: "Taller MxSIG 2.0",
    institution: "Sistema Nacional de Información Estadística y Geográfica (SNIEG)",
    location: "Pachuca, Hgo."
  },
  {
    period: "Julio de 2025",
    title: "Escuela Nacional de Supercómputo orientada al Análisis de Series de Tiempo",
    institution: "Instituto Potosino de Investigación Científica y Tecnológica, A. C. (IPICYT)",
    location: "San Luis Potosí, SLP"
  },
  {
    period: "Febrero de 2025",
    title: "Taller de Modelado Matemático de Sistemas Endocrinos",
    institution: "Centro de Investigación en Matemáticas, A. C. (CIMAT)",
    location: "Guanajuato, Gto."
  },
  {
    period: "Enero de 2025",
    title: "7.º Coloquio del Departamento de Matemáticas",
    institution: "Universidad Autónoma Metropolitana (UAM)",
    location: "Iztapalapa, CDMX"
  },
  {
    period: "Diciembre de 2024",
    title: "School of Mathematical Epidemiology",
    institution: uaeh,
    location: "Mineral de la Reforma, Hgo."
  },
  {
    period: "Noviembre de 2024",
    title: "Tercera Escuela AME en Estadística Aplicada y Ciencia de Datos",
    institution: "Asociación Mexicana de Estadística (AME), en la Universidad Nacional Autónoma de México (UNAM)",
    location: "Coyoacán, CDMX"
  },
  {
    period: "Julio de 2024",
    title: "Escuela de Verano",
    institution: "Centro de Investigación y de Estudios Avanzados del Instituto Politécnico Nacional (CINVESTAV)",
    location: "Zacatenco, CDMX"
  },
  {
    period: "2018 y 2017",
    title: "Concursos Estatales de Hidalgo de la Olimpiada Mexicana de Matemáticas (OMM)",
    description: "Obtuve uno de los 18 lugares a nivel estatal en bachillerato (2018) y en secundaria (2017)."
  }
];

const skillGroups = [
  {
    label: "Lenguajes",
    icon: "code",
    title: "Lenguajes principales",
    featured: true,
    tools: [
      {
        name: "R",
        logo: "r.svg",
        role: "Análisis estadístico y espacial",
        libraries: ["dplyr", "tidyr", "stringr", "sf", "raster", "Shiny", "Leaflet"],
        description: "Con sf y Shiny calculo tiempos de traslado a pie o en auto por la red carretera.",
        examples: ["carreteras", "transporte", "infografias"]
      },
      {
        name: "Python",
        logo: "python.svg",
        role: "Automatización y análisis",
        libraries: ["pandas", "GeoPandas", "Plotly", "Dash", "Dash Leaflet"],
        description: "Con GeoPandas y Dash, vinculo mediciones de cloro con sus municipios para comparar la calidad del agua.",
        examples: ["agua", "complejidad", "actividades"]
      },
      {
        name: "JavaScript",
        logo: "javascript.svg",
        role: "Mapas y visualización web",
        libraries: ["Leaflet", "Chart.js"],
        description: "Sincronizo mapas de Leaflet y gráficas de Chart.js para explorar más de 80 mil avistamientos en Hidalgo.",
        examples: ["biodiversidad", "movilidad", "siniestralidad"]
      }
    ]
  },
  {
    label: "Datos",
    icon: "database",
    title: "Gestión y preparación de datos",
    tools: [
      {
        name: "SQL", logo: "sql.svg", role: "Consultas y cruces", related: ["PostgreSQL", "R", "Python"],
        description: "Relaciono tablas por claves geográficas y selecciono los periodos que voy a comparar antes de cargar los datos en R o Python."
      },
      {
        name: "PostgreSQL", logo: "postgresql.svg", role: "Bases de datos", related: ["SQL", "R", "Python"],
        description: "Organizo datos en tablas relacionadas y uso consultas SQL para combinar información de distintas fuentes."
      },
      {
        name: "pandas", logo: "pandas.svg", role: "Limpieza de tablas", related: ["Python", "GeoPandas"],
        description: "Reviso tipos de datos, duplicados y valores faltantes antes de combinar archivos. Así evito contar dos veces un mismo registro."
      },
      {
        name: "dplyr", logo: "dplyr.svg", role: "Filtros y agrupación", related: ["R", "tidyr", "sf"],
        description: "Agrupo registros por municipio y región para calcular indicadores a distintas escalas con las mismas reglas."
      },
      {
        name: "tidyr", logo: "tidyr.svg", role: "Estructura de datos", related: ["R", "dplyr"],
        description: "Cuando una tabla tiene una columna por año, la reorganizo en una serie que puedo filtrar, comparar y graficar por periodo."
      },
      {
        name: "stringr", logo: "stringr.svg", role: "Limpieza de texto", related: ["R", "dplyr"],
        description: "Normalizo nombres y claves antes de cruzar fuentes para que diferencias de formato o espacios extra no separen registros."
      }
    ]
  },
  {
    label: "Geoespacial",
    icon: "map",
    title: "Análisis espacial y mapas",
    tools: [
      {
        name: "sf", logo: "sf.png", role: "Análisis vectorial", related: ["R", "dplyr", "Leaflet"],
        description: "Cruzo puntos y polígonos en R para identificar qué localidades quedan dentro de una zona de riesgo o de cobertura."
      },
      {
        name: "GeoPandas", logo: "geopandas.svg", role: "Datos geográficos", related: ["Python", "pandas", "Dash"],
        description: "Verifico que las capas usen el mismo sistema de coordenadas y asocio cada indicador con su municipio antes de dibujar el mapa."
      },
      {
        name: "raster", logo: "raster.svg", role: "Análisis por celdas", related: ["R", "sf"],
        description: "Comparo capas de uso de suelo y cobertura celda por celda para identificar áreas que cumplen varios criterios a la vez."
      },
      {
        name: "Leaflet", logo: "leaflet.svg", role: "Mapas interactivos", related: ["R", "JavaScript", "Shiny"],
        description: "Superpongo rutas y localidades en mapas interactivos. Al seleccionar un punto se pueden consultar distancias y tiempos de traslado.",
        examples: ["comunidades", "biodiversidad", "agua"]
      },
      {
        name: "Dash Leaflet", logo: "dash-leaflet.svg", role: "Mapas en Dash", related: ["Python", "Dash", "Leaflet"],
        description: "Conecto el mapa con los controles de una aplicación Dash para que al seleccionar una zona se actualicen los indicadores."
      }
    ]
  },
  {
    label: "Web y tableros",
    icon: "chart",
    title: "Aplicaciones y tableros",
    tools: [
      {
        name: "Dash", logo: "dash.svg", role: "Tableros en Python", related: ["Python", "Plotly", "Dash Leaflet"],
        description: "Conecto los filtros del tablero con cálculos en Python. Una misma selección permite comparar un mapa municipal y su serie histórica."
      },
      {
        name: "Shiny", logo: "shiny.svg", role: "Aplicaciones en R", related: ["R", "sf", "Leaflet"],
        description: "Convierto cálculos de R en controles interactivos para que cualquier persona pueda probar distintos tiempos de recorrido y consultar su cobertura."
      },
      {
        name: "Plotly", logo: "plotly.svg", role: "Gráficas interactivas", related: ["Python", "Dash"],
        description: "Trazo series históricas que permiten consultar el valor exacto de cada periodo y comparar la evolución de distintos municipios."
      },
      {
        name: "Chart.js", logo: "chartjs.svg", role: "Gráficas en la web", related: ["JavaScript", "Leaflet"],
        description: "Integro gráficas en el navegador para comparar frecuencias por día, hora o categoría junto a la distribución geográfica de los registros."
      },
      {
        name: "HTML", logo: "html.svg", role: "Estructura web", related: ["CSS", "JavaScript"],
        description: "Organizo formularios, controles y tablas con etiquetas y encabezados que facilitan la lectura y la navegación por teclado."
      },
      {
        name: "CSS", logo: "css.svg", role: "Diseño adaptable", related: ["HTML", "JavaScript"],
        description: "Adapto los mapas y sus controles al espacio disponible para mantener legibles los resultados tanto en el teléfono como en la computadora."
      }
    ]
  },
  {
    label: "Entrega",
    icon: "tools",
    title: "Nube, despliegue y documentación",
    tools: [
      {
        name: "Git", logo: "git.svg", role: "Control de versiones", related: ["R", "Python", "JavaScript"],
        description: "Conservo el historial del código para rastrear cambios en un cálculo, revisar diferencias y recuperar una versión anterior."
      },
      {
        name: "Docker", logo: "docker.svg", role: "Contenedores", related: ["Dash", "Shiny", "AWS"],
        description: "Empaqueto una aplicación con sus dependencias para reproducir el entorno de ejecución cuando cambia el equipo o el servidor."
      },
      {
        name: "AWS", logo: "aws.svg", role: "Amazon Web Services", related: ["Docker", "PostgreSQL"],
        description: "Con Amazon Web Services (AWS) puedo almacenar datos y alojar aplicaciones web en la nube."
      },
      {
        name: "Quarto", logo: "quarto.svg", role: "Informes e infografías", related: ["R", "dplyr", "Microsoft Office"],
        description: "Combino código de R, gráficas y texto en Quarto para generar las infografías municipales y regionales de «Hidalgo en números».",
        examples: ["infografias"]
      },
      {
        name: "LaTeX", logo: "latex.svg", role: "Documentación técnica", related: ["R", "Python"],
        description: "Documento fórmulas, supuestos y definiciones en informes técnicos para que otras personas puedan verificar el cálculo de cada indicador."
      },
      {
        name: "Microsoft Office", logo: "office.svg", role: "Informes y hojas de cálculo", related: ["SQL", "R", "Python"],
        description: "Preparo tablas en Excel e informes editables que los equipos pueden revisar y compartir junto con los resultados del análisis.",
        projectTag: "Excel"
      },
      {
        name: "Canva", logo: "canva.svg", role: "Diseño gráfico", related: ["Microsoft Office", "Plotly"],
        description: "Diseño infografías y presentaciones para explicar los resultados de mis análisis con mapas, gráficas y textos breves."
      }
    ]
  }
];
