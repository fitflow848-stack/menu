export function formatPrecio(precio: number | string) {
  const value = typeof precio === "string" ? Number(precio) : precio;
  return `S/ ${value.toFixed(2)}`;
}

export function formatFecha(fecha: Date | string) {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  return d.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function formatFechaHora(fecha: Date | string) {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  return d.toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" });
}

export function toDateInputValue(fecha: Date) {
  return fecha.toISOString().slice(0, 10);
}

export function dateKey(fecha: Date | string) {
  return typeof fecha === "string" ? fecha.slice(0, 10) : toDateInputValue(fecha);
}
