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

document.documentElement.dataset.theme = "dark";
// No descargar ni mostrar la portada mientras se prepara un enlace directo.
if (location.hash && location.hash !== "#inicio") document.documentElement.dataset.loading = "";
