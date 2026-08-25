const TELEFONO_KEY = "menu:telefono";

export function getTelefonoRecordado(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(TELEFONO_KEY) ?? "";
  } catch {
    return "";
  }
}

export function guardarTelefono(telefono: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TELEFONO_KEY, telefono);
  } catch {
    // localStorage no disponible (privado/bloqueado); no es critico
  }
}
