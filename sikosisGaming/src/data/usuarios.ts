export type Rol = "Administrador" | "Vendedor" | "Cliente";

export interface UsuarioDemo {
  id?: number;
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
