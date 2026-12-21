const contact = {
  email: "eag.eleven1@gmail.com",
  phone: "+52 55 1181 6240",
  whatsappMessage: "Hola, me gustaría obtener más información sobre sus servicios.",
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
    icon: "code",
    title: "Desarrollo web",
    description: "Creo interfaces para consultar indicadores, filtrar registros y descargar resultados desde el navegador.",
    tools: ["JavaScript", "HTML", "CSS", "Bootstrap", "Dash", "Shiny"]
  },
  {
    icon: "chart",
    title: "Análisis y visualización",
    description: "Depuro bases de datos y construyo gráficas para comparar municipios y seguir la evolución de sus indicadores.",
    tools: ["Python", "R", "pandas", "dplyr", "Plotly", "Chart.js"]
  },
  {
    icon: "map",
    title: "Análisis geoespacial",
    description: "Combino capas vectoriales y ráster para calcular tiempos de traslado y delimitar zonas de riesgo.",
    tools: ["Leaflet", "GeoPandas", "sf", "GeoJSON", "GeoTIFF"]
  },
  {
    icon: "tools",
    title: "Herramientas de trabajo",
    description: "Documento los pasos de cada análisis en cuadernos y reportes. Conservo el historial de cambios y comparto el código.",
    tools: ["Git", "GitHub", "Jupyter", "Quarto", "Excel"]
  }
];
