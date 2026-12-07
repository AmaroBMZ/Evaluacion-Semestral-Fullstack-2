import { regiones } from "../data/regiones";
import type { UsuarioDemo } from "../data/usuarios";

// Reglas puras: no buscan elementos HTML; React muestra sus errores en los formularios.
export function runValido(run: string) {
  if (!/^\d{6,8}[\dKk]$/.test(run) || /^0+$/.test(run.slice(0, -1)))
    return false;
  let suma = 0;
  let factor = 2;
  for (let i = run.length - 2; i >= 0; i--) {
    suma += Number(run[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const resto = 11 - (suma % 11);
  return (
    run.slice(-1).toUpperCase() ===
    (resto === 11 ? "0" : resto === 10 ? "K" : String(resto))
  );
}

export const correoValido = (correo: string) =>
  correo.length <= 100 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(correo);
export const claveValida = (clave: string) =>
  clave.length >= 12 && new TextEncoder().encode(clave).length <= 72;
export const dinero = (numero: number) =>
  "$" + numero.toLocaleString("es-CL", { maximumFractionDigits: 2 });
export const redondear = (numero: number) => Math.round(numero * 100) / 100;
export const imagenValida = (ruta: string) =>
  /^\/?imagenes\/[\w.-]+$/.test(ruta) || /^https:\/\/[^\s]+$/i.test(ruta);
export const imagenSegura = (ruta: string) =>
  !imagenValida(ruta)
    ? "/imagenes/SG_logo.png"
    : ruta.startsWith("imagenes/")
      ? "/" + ruta
      : ruta;

/** Devuelve errores por campo cuando los datos del perfil no cumplen las reglas. */
export function validarPerfil(usuario: UsuarioDemo): Record<string, string> {
  const errores: Record<string, string> = {};
  for (const campo of ["nombre", "apellidos", "direccion"] as const) {
    if (!usuario[campo].trim()) errores[campo] = "Completa este campo.";
    else if (
      usuario[campo].length >
      (campo === "direccion" ? 300 : campo === "nombre" ? 50 : 100)
    )
      errores[campo] = "El texto es demasiado largo.";
  }
  if (
    usuario.nacimiento &&
    usuario.nacimiento > new Date().toISOString().slice(0, 10)
  )
    errores.nacimiento = "La fecha no puede ser futura.";
  const region = regiones.find((r) => r.nombre === usuario.region);
  if (!region) errores.region = "Selecciona una región.";
  if (!region?.comunas.includes(usuario.comuna))
    errores.comuna = "Selecciona una comuna de esa región.";
  if (
    usuario.telefono &&
    (!/^\+?[\d\s()-]{7,20}$/.test(usuario.telefono) ||
      usuario.telefono.replace(/\D/g, "").length < 7)
  )
    errores.telefono =
      "Ingresa un teléfono válido, por ejemplo +56 9 1234 5678.";
  return errores;
}

/** Valida los datos de registro o edición y entrega los errores que muestra el formulario. */
export function validarUsuario(
  usuario: UsuarioDemo,
  repetir: string,
  editando = false,
) {
  const errores = validarPerfil(usuario);
  if (!runValido(usuario.run))
    errores.run =
      "RUN inválido: escribe sin puntos ni guion y verifica el dígito.";
  if (!correoValido(usuario.correo))
    errores.correo = "Usa un correo electrónico válido.";
  if ((!editando || usuario.clave) && !claveValida(usuario.clave))
    errores.clave = "La contraseña debe tener entre 12 y 72 bytes.";
  if (usuario.clave !== repetir)
    errores.repetir = "Las contraseñas deben coincidir.";
  return errores;
}
