# Mapa de migración de main a React

Referencia revisada: `origin/main`, commit `0cf19fe`. Los archivos originales se consultan en Git; la rama `migracion` ejecuta únicamente la aplicación React de `sikosisGaming`.

## Por qué se adaptan las funciones

Los scripts antiguos buscaban elementos con `getElementById`, generaban cadenas de HTML y registraban eventos globales. Copiarlos como scripts dentro de React produciría dos responsables modificando la misma interfaz. Se recuperaron las reglas y datos; el renderizado se expresa con JSX y los eventos se asignan a cada componente.

No se importan todas las funciones en `main.tsx`. Ese archivo solo monta la aplicación. Cada página importa lo que utiliza, el router decide cuándo se muestra y el proveedor comparte lo que varias páginas necesitan.

## Correspondencia funcional

Las rutas de destino de esta tabla son relativas a `sikosisGaming/src/`.

| Origen en main | Equivalente React | Responsabilidad |
| --- | --- | --- |
| `js/productos-datos.js`, `js/datos.js` | `data/productos.ts`, `data/usuarios.ts`, `data/modelos.ts` | Semillas y contratos TypeScript |
| `js/regiones.js` | `data/regiones.ts` | Misma copia local de regiones/comunas, exportada como módulo |
| `datosVacios`, `cargarDatos`, `guardarDatos` | `logica/almacenamiento.ts`: `datosIniciales`, `leerDatos`, `guardarDatos` | Crear ejemplos, validar JSON, guardar o propagar error |
| `usuarioActual`, `esAdministrador` | `estado/TiendaProveedor.tsx`, `useTienda`, `exigirAdministrador` | Resolver cuenta activa y comprobar perfil |
| `escapar` | Interpolación JSX de React | Mostrar texto sin construir HTML; no se usa `dangerouslySetInnerHTML` |
| `dinero`, `imagenSegura` | `logica/validaciones.ts`, `ImagenProducto` | Moneda, normalización y respaldo del logo si falla la imagen |
| `avisar` | `TiendaProveedor.avisar` y aviso global en `App` | Estado React con `role=status` o `role=alert` |
| `buscarProducto`, `enlaceDetalle` | Búsqueda en `datos.productos`, `Link` y `useParams` | Resolver producto por su código estable |
| `actualizarCuenta`, `actualizarContador` | `Navbar` | Derivar nombre, perfil y suma de cantidades del contexto |
| `claveCarrito`, `carritoActual` | `TiendaProveedor`: correo activo o `visitante` | Separación del carrito por cuenta |
| `agregarCarrito`, evento de cantidad | `TiendaProveedor.agregar`, `cambiarCantidad` | Cantidades enteras, suma y límite por stock |
| `mostrarCarrito`, eventos de quitar/vaciar | `pages/Carrito.tsx` | Renderizar cantidades/subtotales y actualizar el carrito |
| `confirmarPedido` | `logica/operaciones.ts`: `crearPedido` | Validación completa, descuento de stock y copia histórica |
| `runValido` | `logica/validaciones.ts`: `runValido` | Dígito verificador módulo 11 |
| `errorCampo`, `validarCampo`, `prepararFormulario` | `Formulario`, `Campo`, `validarUsuario`, `validarPerfil` | Errores en español al editar/enviar, foco y atributos accesibles |
| `cargarRegiones`, `cargarComunas` | `FormularioUsuario` | Selectores controlados y reinicio de comuna |
| `leerUsuario`, `usuarioRepetido` | `FormularioUsuario.leer`, `guardarUsuario` | Leer formulario y rechazar RUN/correo duplicado |
| `prepararCuentas`: registro | `Registro`, `guardarUsuario` | Crear Cliente activo y permitir ingreso posterior |
| `prepararCuentas`: login | `Login`, `TiendaProveedor.ingresar`, `combinarCarritos` | Autenticación de demostración, sesión y fusión de carrito |
| `prepararCuentas`: contacto | `Contacto` y `MensajesAdmin` | Guardar consulta y mostrarla al administrador |
| `cargarCategoriasCatalogo`, `mostrarCatalogo` | `Productos`, `Inicio` | Filtrar y renderizar el catálogo con datos actuales |
| `tarjetaProducto`, `mostrarDetalle` | `Tarjeta`, `TarjetaCuerpo`, `DetalleProducto` | Presentación reutilizable y detalle dinámico con cantidad |
| Parámetros `categoria` y búsqueda | `Productos`, `useSearchParams`, enlaces del `Footer` | Filtros expresados en la URL |
| Detección de página activa | `NavLink` en `Navbar` y `Admin` | Estilo activo y `aria-current` |
| Eventos globales `click`/`change` | `onClick`/`onChange`/`onSubmit` de los componentes | Cada componente conecta sus propias acciones |
| Evento `error` de imágenes | `ImagenProducto.onError` | Respaldo al logo sin bucle |
| Evento `storage` | `TiendaProveedor.useEffect` | Actualizar otras pestañas y limpiar el listener al desmontar |
| `comprasDelCliente`, `mostrarMisCompras` | `Cliente`, `ListaOrdenes` | Solo órdenes del correo activo, con detalle y entrega histórica |
| `prepararPerfilCliente`, `guardarMiPerfil` | Ruta protegida `/cliente`, `FormularioUsuario` | Editar datos personales sin alterar identidad/rol |
| `guardarSeguridadCliente` | `TiendaProveedor.actualizarSeguridad` | Confirmar clave, cambiar correo/clave y migrar referencias |
| `accesoPermitido`, `mostrarMenuAdmin` | `Acceso` en `App`, `Admin` | Proteger rutas y limitar el menú según el perfil |
| `enlaceAdmin` | `Link` y `NavLink` | Navegación sin recarga |
| `mostrarResumen` | `ResumenAdmin` | Conteos y stock crítico |
| `mostrarProductosAdmin`, `mostrarProductoAdmin` | `ProductosAdmin`, detalle compartido `/productos/:codigo` | Listado y consulta del producto |
| `generarCodigoProducto`, `editarProducto` | `guardarProducto`, `EditarProducto` | Generación de código, creación y edición |
| Evento de eliminación de producto | `eliminarProducto`, botón en `ProductosAdmin` | Confirmar, limpiar carritos y conservar órdenes |
| `mostrarUsuarios`, `mostrarUsuario`, `editarUsuario` | `UsuariosAdmin`, `VerUsuario`, `EditarUsuario`, `guardarUsuario` | Gestión de perfiles, estados y contraseñas opcionales al editar |
| `mostrarOrdenes`, `mostrarOrden` | `OrdenesAdmin`, `ListaOrdenes` | Lista y detalle desplegable en la misma página |
| `mostrarMensajes` | `MensajesAdmin` | Consultas guardadas, en orden reciente primero |
| `noEncontrado` | Vistas de ausencia y ruta `*` | Manejar registros eliminados y URL desconocidas |

## Recorrido de una compra

1. React Router monta `DetalleProducto` y `useParams` entrega el código de la URL.
2. La página consulta el producto actual en `useTienda()`.
3. Al enviar la cantidad, llama a `agregar`; el proveedor vuelve a leer los datos y comprueba stock.
4. Si se guarda correctamente, cambia el estado React. Navbar y carrito se actualizan desde ese mismo estado.
5. Al ingresar como Cliente, se combinan los carritos sin exceder stock.
6. Al confirmar el pedido, `crearPedido` valida todos los ítems antes de descontar ninguno. Guarda nombres, precios y entrega como copia histórica.
7. El proveedor persiste todo el cambio en la misma estructura JSON y recién entonces muestra éxito.

No hay escritura dentro de un actualizador de `useState`: React puede repetir evaluaciones en `StrictMode`. Las operaciones con efectos se realizan en los manejadores, y los listeners se retiran en la limpieza de `useEffect`.

## Adaptaciones de presentación

- La ficha administrativa del producto reutiliza el detalle público. El detalle de una orden es un desplegable reutilizable en lugar de otra página HTML.
- El navbar se mantiene visible y se adapta por CSS a pantallas pequeñas; no necesita el JavaScript de colapso de Bootstrap.
- Un enlace a otra página usa `Link`; un menú que necesita marcar actividad usa `NavLink`; una redirección después del login usa `useNavigate`. Las anclas del blog/perfil y YouTube conservan `href`.
- Las reglas de almacenamiento se conservan, pero no hay traslado automático entre orígenes diferentes del navegador.

## Lectura sugerida para explicar el proyecto

Lee `main.tsx` → `App.tsx` → `Navbar.tsx` → `Productos.tsx` → `DetalleProducto.tsx` → `TiendaProveedor.tsx` → `operaciones.ts` → `Carrito.tsx`. Después revisa `FormularioUsuario`, `Cliente` y las rutas administrativas.

Pregunta de análisis: si el navbar solo cambia la URL, ¿qué parte decide qué componente aparece y qué permite que el carrito conserve sus datos al cambiar de página?
