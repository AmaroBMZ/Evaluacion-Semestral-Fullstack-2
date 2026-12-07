/** Tipos de usuario y roles que se comparten entre páginas, estado y clientes de API. */
export type Rol = "Administrador" | "Vendedor" | "Cliente";

/** Representa el perfil visible de una cuenta, sin incluir la contraseña. */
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
