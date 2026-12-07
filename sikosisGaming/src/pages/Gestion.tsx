/** Vistas administrativas para consultar y gestionar productos, cuentas, pedidos y mensajes. */
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTienda } from "../estado/TiendaContexto";
import {
  eliminarProducto,
  guardarProducto,
  guardarUsuario,
} from "../logica/operaciones";
import { dinero, imagenValida } from "../logica/validaciones";
import Formulario, { Campo } from "../components/Formulario";
import FormularioUsuario from "../components/FormularioUsuario";
import ListaOrdenes from "../components/ListaOrdenes";
import type { Producto } from "../data/productos";


/** Propone el siguiente código numérico que no está ocupado en el catálogo. */
function codigoSiguiente(productos: Producto[]) {
  const codigos = productos.map((producto) => producto.codigo.trim());
  const numeros = codigos
    .filter((codigo) => /^\d+$/.test(codigo))
    .map(Number)
    .filter(Number.isSafeInteger);
  if (numeros.length) return String(Math.max(...numeros) + 1);
  let siguiente = 1;
  while (codigos.some((codigo) => codigo.toLowerCase() === `prod-${siguiente}`))
    siguiente++;
  return `PROD-${siguiente}`;
}

// App importa estas vistas y las monta dentro del Outlet del panel Admin.
export function ResumenAdmin() {
  const { datos } = useTienda();
  const alertas = datos.productos.filter(
    (p) => p.critico != null && p.stock <= p.critico,
  );
  return (
    <>
      <h2>Resumen</h2>
      <p>
        {datos.productos.length} productos · {datos.usuarios.length} usuarios ·{" "}
        {datos.ordenes.length} órdenes · {datos.mensajes.length} mensajes
      </p>
      <h3>Alertas de stock</h3>
      {alertas.length ? (
        <ul>
          {alertas.map((p) => (
            <li key={p.codigo}>
              {p.nombre}: {p.stock} unidades (límite crítico: {p.critico}).
            </li>
          ))}
        </ul>
      ) : (
        <p>No hay productos con stock crítico.</p>
      )}
    </>
  );
}

/** Lista los productos y ofrece las acciones permitidas de creación, edición y eliminación. */
export function ProductosAdmin() {
  const { datos, usuario, cambiar } = useTienda();
  const admin = usuario?.rol === "Administrador";
  return (
    <>
      <h2>Productos</h2>
      {admin && (
        <Link className="btn boton-verde" to="/admin/productos/nuevo">
          Nuevo producto
        </Link>
      )}
      <div className="tabla-scroll">
        <table>
          <caption>Productos y disponibilidad</caption>
          <thead>
            <tr>
              <th>Código</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {datos.productos.map((p) => (
              <tr key={p.codigo}>
                <td>{p.codigo}</td>
                <td>{p.nombre}</td>
                <td>{dinero(p.precio)}</td>
                <td>
                  {p.stock}
                  {p.critico != null && p.stock <= p.critico && (
                    <strong className="error-campo">Stock crítico</strong>
                  )}
                </td>
                <td>
                  <Link
                    className="btn btn-outline-dark"
                    to={`/productos/${encodeURIComponent(p.codigo)}`}
                  >
                    Ver
                  </Link>
                  {admin && (
                    <>
                      <Link
                        className="btn btn-outline-dark"
                        to={`/admin/productos/${encodeURIComponent(p.codigo)}/editar`}
                      >
                        Editar
                      </Link>
                      <button
                        className="btn btn-outline-danger"
                        onClick={() => {
                          if (
                            window.confirm(
                              `¿Eliminar ${p.nombre}? Se retirará de los carritos; las órdenes se conservarán.`,
                            )
                          )
                            cambiar(
                              (actuales, actor) =>
                                eliminarProducto(actuales, actor, p.codigo),
                              "Producto eliminado.",
                            );
                        }}
                      >
                        Eliminar
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/** Presenta y procesa el formulario administrativo de producto nuevo o existente. */
export function EditarProducto() {
  const { codigo } = useParams();
  const { datos, cambiar } = useTienda();
  const navegar = useNavigate();
  const producto = datos.productos.find((p) => p.codigo === codigo);
  if (codigo && !producto)
    return (
      <>
        <h2>Producto no encontrado</h2>
        <Link to="/admin/productos">Volver</Link>
      </>
    );
  return (
    <>
      <h2>{producto ? "Editar producto" : "Nuevo producto"}</h2>
      <Formulario
        key={codigo ?? "nuevo"}
        validar={(formulario): Record<string, string> => {
          const imagen = String(formulario.get("imagen") ?? "").trim();
          return imagen && !imagenValida(imagen)
            ? { imagen: "Usa imagenes/archivo.jpg o una URL HTTPS." }
            : {};
        }}
        alEnviar={async (formulario) => {
          const texto = (campo: string) =>
            String(formulario.get(campo) ?? "").trim();
          const nuevo: Producto = {
            codigo: texto("codigo"),
            nombre: texto("nombre") || "Sin información",
            descripcion: texto("descripcion") || "Sin información",
            categoria: texto("categoria") || "Sin categoría",
            precio: Number(formulario.get("precio")),
            stock: Number(formulario.get("stock")),
            critico:
              texto("critico") === ""
                ? null
                : Number(formulario.get("critico")),
            imagen: texto("imagen") || "/imagenes/SG_logo.png",
          };
          if (
            await cambiar(
              (actuales, actor) =>
                guardarProducto(actuales, actor, nuevo, codigo),
              "Producto guardado.",
            )
          )
            navegar("/admin/productos");
        }}
      >
        <Campo
          name="codigo"
          etiqueta="Código"
          defaultValue={producto?.codigo ?? codigoSiguiente(datos.productos)}
          readOnly={Boolean(producto)}
          required
          minLength={1}
          maxLength={80}
        />
        <Campo
          name="nombre"
          etiqueta="Nombre"
          defaultValue={producto?.nombre ?? ""}
          maxLength={100}
        />
        <Campo
          name="descripcion"
          etiqueta="Descripción"
          multilinea
          defaultValue={producto?.descripcion ?? ""}
          maxLength={500}
        />
        <Campo
          name="categoria"
          etiqueta="Categoría"
          opciones={[
            ...new Set([
              "Accesorios",
              "Consolas",
              "Videojuegos",
              "Sin categoría",
              ...datos.productos.map((p) => p.categoria),
            ]),
          ]}
          defaultValue={producto?.categoria ?? ""}
        />
        <Campo
          name="precio"
          etiqueta="Precio"
          type="number"
          min={0}
          step="any"
          defaultValue={producto?.precio ?? 0}
          required
        />
        <Campo
          name="stock"
          etiqueta="Stock"
          type="number"
          min={0}
          step={1}
          defaultValue={producto?.stock ?? 0}
          required
        />
        <Campo
          name="critico"
          etiqueta="Stock crítico (opcional)"
          type="number"
          min={0}
          step={1}
          defaultValue={producto?.critico ?? ""}
        />
        <Campo
          name="imagen"
          etiqueta="Imagen (ruta local o URL HTTPS)"
          defaultValue={producto?.imagen ?? ""}
          maxLength={500}
        />
        <button className="btn boton-verde" type="submit">
          Guardar producto
        </button>{" "}
        <Link to="/admin/productos">Cancelar</Link>
      </Formulario>
    </>
  );
}

/** Lista las cuentas y permite al administrador abrir su ficha o editar sus datos. */
export function UsuariosAdmin() {
  const { datos } = useTienda();
  return (
    <>
      <h2>Usuarios</h2>
      <Link className="btn boton-verde" to="/admin/usuarios/nuevo">
        Nuevo usuario
      </Link>
      <div className="tabla-scroll">
        <table>
          <caption>Cuentas de demostración</caption>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Perfil</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {datos.usuarios.map((u) => (
              <tr key={u.correo}>
                <td>
                  {u.nombre} {u.apellidos}
                </td>
                <td>{u.correo}</td>
                <td>{u.rol}</td>
                <td>{u.activo ? "Activo" : "Desactivado"}</td>
                <td>
                  <Link
                    className="btn btn-outline-dark"
                    to={`/admin/usuarios/${encodeURIComponent(u.correo)}`}
                  >
                    Ver
                  </Link>
                  <Link
                    className="btn btn-outline-dark"
                    to={`/admin/usuarios/${encodeURIComponent(u.correo)}/editar`}
                  >
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/** Muestra la ficha de una cuenta seleccionada. */
export function VerUsuario() {
  const { correo } = useParams();
  const { datos } = useTienda();
  const u = datos.usuarios.find((usuario) => usuario.correo === correo);
  // Nunca mostramos la contraseña en las fichas o tablas de usuarios.
  return (
    <>
      {u ? (
        <>
          <h2>
            {u.nombre} {u.apellidos}
          </h2>
          <dl>
            <dt>RUN</dt>
            <dd>{u.run}</dd>
            <dt>Correo</dt>
            <dd>{u.correo}</dd>
            <dt>Perfil</dt>
            <dd>{u.rol}</dd>
            <dt>Estado</dt>
            <dd>{u.activo ? "Activo" : "Desactivado"}</dd>
            <dt>Nacimiento</dt>
            <dd>{u.nacimiento || "No indicado"}</dd>
            <dt>Teléfono</dt>
            <dd>{u.telefono || "No indicado"}</dd>
            <dt>Dirección</dt>
            <dd>
              {u.direccion}, {u.comuna}, {u.region}
            </dd>
          </dl>
        </>
      ) : (
        <h2>Usuario no encontrado</h2>
      )}
      <Link to="/admin/usuarios">Volver a usuarios</Link>
    </>
  );
}

/** Presenta el formulario administrativo para actualizar una cuenta. */
export function EditarUsuario() {
  const { correo } = useParams();
  const { datos, cambiar } = useTienda();
  const navegar = useNavigate();
  const usuario = datos.usuarios.find((u) => u.correo === correo);
  if (correo && !usuario)
    return (
      <>
        <h2>Usuario no encontrado</h2>
        <Link to="/admin/usuarios">Volver</Link>
      </>
    );
  return (
    <>
      <h2>{usuario ? "Editar usuario" : "Nuevo usuario"}</h2>
      <FormularioUsuario
        key={correo ?? "nuevo"}
        inicial={usuario}
        modo="admin"
        alGuardar={async (nuevo, repetir) => {
          const guardado = await cambiar(
            (actuales, actor) =>
              guardarUsuario(actuales, actor, nuevo, repetir, correo),
            "Usuario guardado.",
          );
          if (guardado) navegar("/admin/usuarios");
          return guardado;
        }}
      />
    </>
  );
}

/** Muestra los pedidos para su consulta y seguimiento administrativo. */
export function OrdenesAdmin() {
  const { datos } = useTienda();
  return (
    <>
      <h2>Órdenes de demostración</h2>
      <ListaOrdenes ordenes={datos.ordenes} />
    </>
  );
}
/** Muestra los mensajes enviados desde Contacto para revisión administrativa. */
export function MensajesAdmin() {
  const { datos } = useTienda();
  return (
    <>
      <h2>Mensajes de contacto</h2>
      {datos.mensajes.length ? (
        datos.mensajes
          .slice()
          .reverse()
          .map((m, i) => (
            <article className="panel p-3 mb-3" key={`${m.fecha}-${i}`}>
              <h3 className="h5">{m.nombre}</h3>
              <p>
                {m.correo || "Sin correo"} ·{" "}
                {new Date(m.fecha).toLocaleString("es-CL")}
              </p>
              <p className="texto-mensaje">{m.comentario}</p>
            </article>
          ))
      ) : (
        <p>No hay mensajes recibidos.</p>
      )}
    </>
  );
}
