import type { UsuarioDemo } from "../data/usuarios";
import { cabecerasApi, guardarJwt } from "./apiAuth";

const API_USUARIOS = "http://localhost:8082/api/v1/usuarios";

export interface UsuarioAutenticadoDB {
  id: number;
  nombre: string;
  correo: string;
  telefono: string | null;
  direccion: string | null;
  tipo: "CLIENTE" | "VENDEDOR" | "ADMINISTRADOR";
}

interface RespuestaLoginDB {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  usuario: UsuarioAutenticadoDB;
}

export async function autenticarUsuarioDB(correo: string, clave: string): Promise<UsuarioAutenticadoDB> {
  const respuesta = await fetch(`${API_USUARIOS}/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo: correo.trim().toLowerCase(), clave }),
  });
  if (!respuesta.ok) throw new Error(respuesta.status === 401 ? "Correo o contraseña incorrectos." : `No se pudo iniciar sesión (HTTP ${respuesta.status}).`);
  const resultado = await respuesta.json() as RespuestaLoginDB;
  if (resultado.tokenType !== "Bearer" || !resultado.usuario?.correo)
    throw new Error("El backend devolvió una respuesta de inicio de sesión inválida.");
  guardarJwt(resultado.accessToken, resultado.expiresIn);
  return resultado.usuario;
}

export async function guardarUsuarioBackend(usuario: UsuarioDemo): Promise<void> {
  const listadoRespuesta = await fetch(API_USUARIOS, { headers: cabecerasApi(true, false) });
  if (!listadoRespuesta.ok) throw new Error(`No se pudo consultar usuarios (HTTP ${listadoRespuesta.status}).`);
  const listado = await listadoRespuesta.json() as Array<{id:number; correo:string}>;
  const existente = listado.find((u) => u.correo.toLowerCase() === usuario.correo.toLowerCase());
  const payload = {
    nombre: `${usuario.nombre} ${usuario.apellidos}`.trim(),
    correo: usuario.correo,
    telefono: usuario.telefono ?? "",
    direccion: [usuario.direccion, usuario.comuna, usuario.region].filter(Boolean).join(", "),
    tipo: usuario.rol === "Administrador" ? "ADMINISTRADOR" : usuario.rol === "Vendedor" ? "VENDEDOR" : "CLIENTE",
    clave: usuario.clave,
  };
  const esRolPrivilegiado = usuario.rol !== "Cliente";
  const url = existente
    ? `${API_USUARIOS}/${existente.id}`
    : esRolPrivilegiado
      ? `${API_USUARIOS}/admin`
      : API_USUARIOS;
  const respuesta = await fetch(url, {
    method: existente ? "PUT" : "POST",
    headers: cabecerasApi(true),
    body: JSON.stringify(payload),
  });
  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new Error(detalle || `No se pudo guardar el usuario (HTTP ${respuesta.status}).`);
  }
}

export async function crearClienteBackend(usuario: UsuarioDemo): Promise<void> {
  const respuesta = await fetch(API_USUARIOS, {
    method: "POST",
    headers: cabecerasApi(false),
    body: JSON.stringify({
      nombre: `${usuario.nombre} ${usuario.apellidos}`.trim(),
      correo: usuario.correo,
      telefono: usuario.telefono ?? "",
      direccion: [usuario.direccion, usuario.comuna, usuario.region].filter(Boolean).join(", "),
      tipo: "CLIENTE",
      clave: usuario.clave,
    }),
  });
  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new Error(detalle || `No se pudo guardar la cuenta (HTTP ${respuesta.status}).`);
  }
}

async function actualizarMiCuenta(cambios: Record<string, string>): Promise<void> {
  const respuesta = await fetch(`${API_USUARIOS}/me`, {
    method: "PUT",
    headers: cabecerasApi(true),
    body: JSON.stringify(cambios),
  });
  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new Error(detalle || `No se pudo actualizar la cuenta (HTTP ${respuesta.status}).`);
  }
  const resultado = await respuesta.json() as RespuestaLoginDB;
  guardarJwt(resultado.accessToken, resultado.expiresIn);
}

export function guardarPerfilBackend(usuario: UsuarioDemo): Promise<void> {
  return actualizarMiCuenta({
    nombre: `${usuario.nombre} ${usuario.apellidos}`.trim(),
    correo: usuario.correo,
    telefono: usuario.telefono ?? "",
    direccion: [usuario.direccion, usuario.comuna, usuario.region].filter(Boolean).join(", "),
  });
}

export function guardarCredencialesBackend(correo: string, claveActual: string, claveNueva: string): Promise<void> {
  return actualizarMiCuenta({ correo, claveActual, claveNueva });
}
