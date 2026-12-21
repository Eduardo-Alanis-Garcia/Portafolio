// Se ejecuta antes de dibujar la página para evitar un cambio de tema al cargar.
const preferences = {
  read(key) {
    try {
      return localStorage.getItem("portfolio." + key);
    } catch {
      return null;
    }
  },
  save(key, value) {
    try {
      localStorage.setItem("portfolio." + key, value);
    } catch {
      // La navegación también funciona sin almacenamiento persistente.
    }
  }
};

if (preferences.read("theme") === "light") document.documentElement.dataset.theme = "light";
if (preferences.read("compact") === "true" || matchMedia("(max-width: 1050px)").matches) {
  document.documentElement.setAttribute("data-compact", "");
}
