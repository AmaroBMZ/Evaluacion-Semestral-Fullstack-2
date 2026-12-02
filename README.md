# Sikosis Gaming — React, TypeScript y Vite

Proyecto académico Full Stack II de Amaro Barria y Felipe Hernández. Esta versión está en la rama `migracion` y recupera la lógica de la tienda HTML/JavaScript de `main` usando componentes, estado y eventos React.

## Ejecutar en Windows

Requisito: Node.js compatible con Vite 8 (se verificó con Node 24.18.0). Abre una terminal en la raíz del repositorio:

```powershell
cd sikosisGaming
npm.cmd ci
npm.cmd run dev
```

Abre la URL que indique Vite. En PowerShell se usa `npm.cmd` para evitar que la política de ejecución bloquee `npm.ps1`. No abras `index.html` con doble clic ni con Live Server: esta aplicación requiere Vite.

```powershell
npm.cmd run build      # TypeScript y compilación de producción en dist/
npm.cmd run lint       # Revisión de TypeScript/React con ESLint
npm.cmd run preview    # Servir la compilación de dist/
```

## Qué se corrigió

- Instalación de **`react-router-dom`**. `BrowserRouter` reemplaza la navegación manual basada en `window.location.hash`.
- `Link` para navegar dentro de la tienda; `NavLink` en los menús para indicar la sección activa. Se conservan los `<a href>` de enlaces externos y anclas dentro de una página.
- Rutas de catálogo y detalle: `/productos` y `/productos/:codigo`. Una URL inexistente muestra un mensaje, sin caer silenciosamente en Inicio.
- Navbar y footer comunes. El router decide qué página se monta; el navbar no importa ni ejecuta las páginas.
- Formularios, carrito y panel conectados a datos persistentes. La versión previa de `migracion` tenía varias pantallas sin operaciones reales.
- Comentarios en español, validaciones compartidas, pruebas de navegador y documentación de la migración.

## Dónde se ejecuta cada componente

El navegador carga `sikosisGaming/index.html`, cuyo script inicia `src/main.tsx`. `createRoot` monta React en el elemento `#root`:

```text
main.tsx
└── StrictMode
    └── BrowserRouter                  Proporciona las rutas y la navegación
        └── TiendaProveedor            Mantiene datos, sesión, carrito y avisos
            └── App                    Declara las rutas
                ├── DesplazamientoRuta Ajusta foco, título y desplazamiento
                ├── Navbar             Siempre visible; Link/NavLink
                ├── Routes             Monta la página según la URL
                │   ├── Inicio → Hero, Contenedor, Tarjeta
                │   ├── Productos → Contenedor, Tarjeta
                │   │   └── Tarjeta → ImagenProducto, TarjetaCuerpo, Boton2
                │   ├── DetalleProducto → ImagenProducto, Formulario
                │   ├── Carrito → ImagenProducto
                │   ├── Registro → FormularioUsuario → Formulario, Campo
                │   ├── Login / Contacto → Formulario, Campo
                │   ├── Cliente → FormularioUsuario, Formulario, ListaOrdenes
                │   ├── Admin → Outlet → vistas de Gestion.tsx
                │   └── Blog / Nosotros
                └── Footer             Siempre visible
```

Importar un componente permite usarlo en JSX; no significa que todas las páginas deban mostrarse juntas. `Routes` elige la coincidencia y `Outlet` muestra la ruta hija del panel. `Boton.tsx` conserva un alias de `Boton2`; no necesita montarse por separado. `App.css`, `index.css` y los assets de ejemplo de Vite no se importan en el recorrido actual. El diseño activo está en `src/estilos.css`, cargado después de Bootstrap.

## Rutas y permisos

| Ruta | Componente | Acceso |
| --- | --- | --- |
| `/` | `Inicio` | Público |
| `/inicio` | Redirección a `/` | Público |
| `/productos` | `Productos` | Público |
| `/productos/:codigo` | `DetalleProducto`, lee `codigo` con `useParams` | Público |
| `/carrito` | `Carrito` | Público; solo Cliente confirma pedidos |
| `/blog`, `/nosotros`, `/contacto` | `Blog`, `Nosotros`, `Contacto` | Público |
| `/login`, `/registro` | `Login`, `Registro` | Público |
| `/cliente` | `Cliente` | Cliente |
| `/admin` | `Admin` + `ResumenAdmin` | Administrador; Vendedor se redirige a productos |
| `/admin/productos` | `ProductosAdmin` | Administrador y Vendedor |
| `/admin/productos/nuevo` | `EditarProducto` | Administrador |
| `/admin/productos/:codigo/editar` | `EditarProducto` | Administrador |
| `/admin/ordenes` | `OrdenesAdmin` + `ListaOrdenes` | Administrador y Vendedor |
| `/admin/usuarios` | `UsuariosAdmin` | Administrador |
| `/admin/usuarios/nuevo` | `EditarUsuario` | Administrador |
| `/admin/usuarios/:correo` | `VerUsuario` | Administrador |
| `/admin/usuarios/:correo/editar` | `EditarUsuario` | Administrador |
| `/admin/mensajes` | `MensajesAdmin` | Administrador |
| Cualquier otra | Página no encontrada | Público |

Ejemplo: `/productos/control`. Los filtros usan `/productos?categoria=Consolas&buscar=portátil`. Los códigos y correos se codifican con `encodeURIComponent` al construir enlaces. Las antiguas URL HTML y `#detalle-control` fueron sustituidas por estas rutas.

Para alojar la compilación con `BrowserRouter`, el servidor debe devolver `index.html` para rutas de la aplicación que no sean archivos. Vite ya permite abrir y recargar rutas directamente. Un hosting estático sin esa regla puede devolver 404 al recargar `/productos/control`. La configuración actual supone alojamiento en la raíz del dominio; un subdirectorio requiere adaptar `base`, `basename` y las rutas de imágenes.

## Funciones recuperadas de main

- Catálogo compartido por Inicio y Productos; búsqueda, categorías, imágenes alternativas y detalle con cantidad.
- Carrito por cuenta y carrito de visitante, cantidades enteras, control de stock, quitar y vaciar.
- Fusión del carrito de visitante al ingresar como Cliente, limitada al stock actual.
- Registro con RUN módulo 11, dominios de correo permitidos, confirmación de contraseña y rechazo de duplicados.
- Selección dependiente de región/comuna con los datos locales de `main`; al cambiar región se borra la comuna anterior.
- Inicio/cierre de sesión, cuenta activa y permisos Cliente/Vendedor/Administrador.
- Pedidos de prueba: verifican disponibilidad otra vez, descuentan stock, vacían el carrito y conservan copia de productos, precios y entrega.
- Perfil del Cliente, compras propias y cambio de correo/contraseña confirmando la contraseña actual. El cambio de correo conserva las referencias del carrito y pedidos.
- Contacto persistente, visible al Administrador; no envía correos reales.
- Administración de productos: crear, consultar, editar, eliminar y alertas de stock crítico.
- Administración de usuarios: crear, consultar, editar perfil y activar/desactivar. Un administrador no puede desactivarse ni quitarse su propio perfil.
- Vendedor: consulta productos y órdenes, sin edición ni acceso a usuarios o mensajes.
- Blog, artículos, video, Nosotros, foco de teclado y diseño adaptable.

La comparación por función y la explicación del flujo están en [docs/MIGRACION_REACT.md](docs/MIGRACION_REACT.md).

## Datos, persistencia y reglas

`TiendaProveedor` expone los datos mediante `useTienda()`. Las reglas de negocio están en `src/logica/operaciones.ts`; las validaciones, en `validaciones.ts`; la lectura/escritura, en `almacenamiento.ts`.

- `localStorage`: clave **`sikosis-datos-v1`** con caché y estado local de productos, usuarios, carritos, órdenes y mensajes.
- `sessionStorage`: clave **`sikosis-sesion-v1`** con el correo activo y **`sikosis-jwt-v1`** con el token temporal de PostgreSQL. El token expira según `expiresIn` y se elimina al cerrar sesión.
- El login se valida contra PostgreSQL. Las peticiones protegidas de productos, usuarios y pedidos envían `Authorization: Bearer <token>`; catálogo, registro y contacto siguen siendo públicos.
- Se conserva el formato de `main`, incluidas imágenes `imagenes/...`, que React normaliza a `/imagenes/...`. Los datos previos solo son visibles si se usa el mismo navegador y origen (protocolo, host y puerto); cambiar desde Live Server a Vite no transfiere los datos automáticamente.
- Cada cambio vuelve a leer los datos, valida y guarda antes de actualizar la interfaz. Los errores de lectura/escritura se muestran sin sobrescribir un JSON corrupto con ejemplos ni anunciar éxito.
- El evento `storage` actualiza las otras pestañas del mismo origen. Esto no sustituye una transacción de servidor si dos pestañas escriben exactamente a la vez.
- El carrito usa precios actuales y no reserva stock. Cada orden guarda una copia histórica. Modificar el perfil o eliminar un producto no reescribe pedidos anteriores.
- Precio: número no negativo, mostrado con hasta dos decimales. Stock y umbral crítico: enteros no negativos; crítico vacío significa sin umbral.
- El código de producto y el correo de usuario no cambian desde administración. En edición de usuario, ambas contraseñas vacías conservan la actual.
- El registro público siempre crea un Cliente activo. Correo opcional en contacto; si se escribe, se valida. Textos obligatorios de solo espacios no se aceptan.

Esta entrega académica ya conecta el frontend con las APIs PostgreSQL locales. Las cuentas demo y las credenciales de prueba son públicas y no deben reutilizarse; `sessionStorage` evita conservar el token después de cerrar la pestaña, pero no reemplaza una cookie `HttpOnly` ni una sesión de producción. El backend debe seguir siendo quien valide identidad y permisos.

Para reiniciar voluntariamente la demostración, elimina **solo** estas dos claves desde las herramientas del navegador y recarga. Se perderán los datos locales creados en ese origen. No hace falta reiniciar para aplicar cambios de código; las semillas no reemplazan datos guardados.

## Cuentas iniciales

| Perfil | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@duoc.cl | Admin123 |
| Vendedor | vendedor@duoc.cl | Venta123 |
| Cliente | cliente@gmail.com | Cliente123 |

Usa datos ficticios. RUN válido para una cuenta de prueba nueva: `123456785`. Si cambias una cuenta desde la aplicación, utiliza sus credenciales actualizadas.

## Comprobaciones

Desde `sikosisGaming`:

```powershell
npx.cmd playwright install chromium  # Solo la primera vez en cada equipo
npm.cmd run test:e2e
```

Las pruebas usan un navegador aislado y un servidor temporal en `127.0.0.1:4173`; no modifican los datos del navegador personal. El puerto debe estar libre. `playwright.config.ts` y `tests/tienda.spec.ts` forman parte del repositorio; capturas y resultados se ignoran en Git.

Cobertura: rutas directas, navbar activo, Atrás/Adelante, navegación sin recarga, carrito persistente, fusión, cantidades y stock, pedidos e historial, registro/duplicados, región/comuna, cambio de credenciales, contacto, productos administrativos, cuentas/perfiles, restricciones del vendedor, almacenamiento corrupto/sin espacio, actualización entre pestañas y catálogo móvil. Las pruebas no acreditan un backend ni disponibilidad del servicio en producción.

## Estructura para estudiar

```text
sikosisGaming/
├── src/
│   ├── main.tsx             Montaje de React y proveedores
│   ├── App.tsx              Rutas, permisos y estructura común
│   ├── components/          Elementos reutilizables y formularios
│   ├── pages/               Pantallas de cada ruta
│   ├── estado/              Contexto y proveedor de la tienda
│   ├── logica/              Reglas, validaciones y persistencia
│   ├── data/                Interfaces, datos iniciales y regiones
│   └── estilos.css          Estilos propios
├── public/imagenes/         Imágenes conservadas
├── tests/                   Pruebas de navegador
└── package.json             Dependencias y comandos
```

## Fuentes y colaboración

- [Repositorio del equipo](https://github.com/AmaroBMZ/Evaluacion-Semestral-Fullstack-2). Referencia de la lógica original: `main`, commit `0cf19fe`.
- [React Router: rutas declarativas](https://reactrouter.com/start/declarative/routing), [navegación](https://reactrouter.com/start/declarative/navigating) y [paquete react-router-dom](https://api.reactrouter.com/v7/modules/react-router-dom.html).
- [Bootstrap](https://getbootstrap.com/), instalado como dependencia local.
- [Origen de regiones/comunas](https://github.com/climoralesg/api-regiones-provincias-comunas-Chile/blob/main/territoriochile.json); se conserva la copia incluida en `main`.
- [Fuentes de imágenes](sikosisGaming/public/imagenes/FUENTES.md) y [video oficial de Minecraft](https://www.youtube.com/watch?v=MmB9b5njVbA).

Trabaja en `migracion`, revisa `git diff` y ejecuta las comprobaciones antes de crear un commit. Git guarda los cambios cuando haces `commit`; `push` los envía a GitHub.
