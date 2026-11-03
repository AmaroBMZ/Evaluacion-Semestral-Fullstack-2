export type Rol = "Administrador" | "Vendedor" | "Cliente";

export interface UsuarioDemo {
  run: string;
  nombre: string;
  apellidos: string;
  correo: string;
  clave: string;
  rol: Rol;
  activo: boolean;
  nacimiento: string;
  direccion: string;
  region: string;
  comuna: string;
  telefono?: string;
}

// Estas cuentas son públicas y sirven solamente para la evaluación.
// Las claves locales NO ofrecen seguridad real. No usar datos ni claves personales.
export const usuariosDemo: UsuarioDemo[] = [
  {
    run: "111111111",
    nombre: "Administrador",
    apellidos: "Demo",
    correo: "admin@duoc.cl",
    clave: "Admin123",
    rol: "Administrador",
    activo: true,
    nacimiento: "",
    region: "Metropolitana de Santiago",
    comuna: "Santiago",
    direccion: "Dirección de demostración 1",
  },
  {
    run: "222222222",
    nombre: "Vendedor",
    apellidos: "Demo",
    correo: "vendedor@duoc.cl",
    clave: "Venta123",
    rol: "Vendedor",
    activo: true,
    nacimiento: "",
    region: "Metropolitana de Santiago",
    comuna: "Santiago",
    direccion: "Dirección de demostración 2",
  },
  {
    run: "333333333",
    nombre: "Cliente",
    apellidos: "Demo",
    correo: "cliente@gmail.com",
    clave: "Cliente123",
    rol: "Cliente",
    activo: true,
    nacimiento: "",
    region: "Metropolitana de Santiago",
    comuna: "Santiago",
    direccion: "Dirección de demostración 3",
  },
];
