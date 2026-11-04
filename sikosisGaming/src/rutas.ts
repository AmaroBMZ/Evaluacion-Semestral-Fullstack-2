// ==========================================
// CONFIGURACIÓN CENTRALIZADA DE RUTAS
// ==========================================
// Este archivo actúa como fuente única de verdad para las rutas y páginas de la aplicación.
// Permite que el Navbar y el Footer se construyan dinámicamente según la visibilidad y el rol del usuario.

import type { Rol } from "./data/usuarios";

// Tipo para el rol requerido:
// - Si la página no exige rol, se pone en false (pública).
// - Si exige rol, se indica el rol o lista de roles permitidos.
export type RolRequerido = Rol | Rol[] | false;

// Estructura de cada ruta o página de la aplicación
export interface RutaApp {
  nombre: string;       // Nombre de la página para menús y enlaces
  ruta: string;         // Dirección o URL a la que se navega
  enNavbar: boolean;    // Si se muestra en la barra de navegación superior
  enFooter: boolean;    // Si se muestra en el pie de página
  rol: RolRequerido;    // Rol requerido: si no hay restricción de rol, se pone en false
}

// Lista centralizada de páginas del proyecto
export const rutas: RutaApp[] = [
  {
    nombre: "Inicio",
    ruta: "/",
    enNavbar: true,
    enFooter: true,
    rol: false, // Accesible por todos sin requerir rol
  },
  {
    nombre: "Productos",
    ruta: "/productos",
    enNavbar: true,
    enFooter: true,
    rol: false,
  },
  {
    nombre: "Nosotros",
    ruta: "/nosotros",
    enNavbar: true,
    enFooter: true,
    rol: false,
  },
  {
    nombre: "Blog",
    ruta: "/blog",
    enNavbar: true,
    enFooter: true,
    rol: false,
  },
  {
    nombre: "Contacto",
    ruta: "/contacto",
    enNavbar: true,
    enFooter: true,
    rol: false,
  },
  {
    nombre: "Carrito",
    ruta: "/carrito",
    enNavbar: false, // En el Navbar se muestra con su botón propio con contador
    enFooter: true,
    rol: false,
  },
  {
    nombre: "Iniciar sesión",
    ruta: "/login",
    enNavbar: false, // Se gestiona en la sección de cuenta del Navbar
    enFooter: false,
    rol: false,
  },
  {
    nombre: "Registrarse",
    ruta: "/registro",
    enNavbar: false,
    enFooter: false,
    rol: false,
  },
  {
    nombre: "Mi Cuenta",
    ruta: "/cliente",
    enNavbar: false,
    enFooter: false,
    rol: "Cliente", // Solo accesible si el usuario tiene rol Cliente
  },
  {
    nombre: "Panel Admin",
    ruta: "/admin",
    enNavbar: false,
    enFooter: false,
    rol: ["Administrador", "Vendedor"], // Solo para Administrador o Vendedor
  },
];

// Determina si una ruta es visible según el rol actual del usuario.
// Si la página exige rol y el usuario no tiene rol (no ha iniciado sesión), retorna false.
export function esRutaVisible(ruta: RutaApp, rolActual?: Rol | null): boolean {
  // Si no requiere rol (rol es false), es pública y siempre visible
  if (ruta.rol === false) {
    return true;
  }

  // Si requiere rol pero el usuario no tiene rol activo, no se muestra
  if (!rolActual) {
    return false;
  }

  // Si acepta múltiples roles, verificar si el rol actual está incluido
  if (Array.isArray(ruta.rol)) {
    return ruta.rol.includes(rolActual);
  }

  // Si requiere un único rol, comparar directamente
  return ruta.rol === rolActual;
}

// Filtra las rutas visibles para la barra de navegación (Navbar)
export function obtenerRutasNavbar(rolActual?: Rol | null): RutaApp[] {
  return rutas.filter((ruta) => ruta.enNavbar && esRutaVisible(ruta, rolActual));
}

// Filtra las rutas visibles para el pie de página (Footer)
export function obtenerRutasFooter(rolActual?: Rol | null): RutaApp[] {
  return rutas.filter((ruta) => ruta.enFooter && esRutaVisible(ruta, rolActual));
}

