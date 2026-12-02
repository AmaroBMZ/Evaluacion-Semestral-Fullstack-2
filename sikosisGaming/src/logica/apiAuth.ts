const CLAVE_JWT = "sikosis-jwt-v1";

interface SesionJwt {
  accessToken: string;
  vence: number;
}

function leerSesion(): SesionJwt | null {
  try {
    const valor = sessionStorage.getItem(CLAVE_JWT);
    if (!valor) return null;
    const sesion = JSON.parse(valor) as SesionJwt;
    if (!sesion.accessToken || !Number.isFinite(sesion.vence) || sesion.vence <= Date.now()) {
      sessionStorage.removeItem(CLAVE_JWT);
      return null;
    }
    return sesion;
  } catch {
    sessionStorage.removeItem(CLAVE_JWT);
    return null;
  }
}

export function guardarJwt(accessToken: string, expiresIn: number) {
  if (!accessToken || !Number.isFinite(expiresIn) || expiresIn <= 0)
    throw new Error("El backend devolvió una sesión inválida.");
  sessionStorage.setItem(
    CLAVE_JWT,
    JSON.stringify({ accessToken, vence: Date.now() + expiresIn * 1000 }),
  );
}

export function borrarJwt() {
  sessionStorage.removeItem(CLAVE_JWT);
}

export function cabecerasApi(requiereToken: boolean, json = true): Record<string, string> {
  const headers: Record<string, string> = {};
  if (json) headers["Content-Type"] = "application/json";
  if (requiereToken) {
    const sesion = leerSesion();
    if (!sesion) throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");
    headers.Authorization = `Bearer ${sesion.accessToken}`;
  }
  return headers;
}
