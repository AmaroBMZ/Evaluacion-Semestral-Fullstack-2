import { useSearchParams } from "react-router-dom";
import Tarjeta from "../components/Tarjeta";
import Contenedor from "../components/Contenedor";
import { useTienda } from "../estado/TiendaContexto";

// ==========================================
// PÁGINA CATÁLOGO DE PRODUCTOS
// ==========================================
// Muestra el catálogo completo con soporte para búsqueda por texto y filtros por categoría.
// Los filtros se sincronizan con la URL mediante search params (useSearchParams).
export default function Productos() {
  const { datos, agregar } = useTienda();
  const [parametros, setParametros] = useSearchParams();

  // Lista única de categorías disponibles extraídas dinámicamente de los productos
  const categorias = [
    "Todas",
    ...new Set(datos.productos.map((p) => p.categoria)),
  ];

  const categoria = parametros.get("categoria") ?? "Todas";
  const busqueda = parametros.get("buscar") ?? "";

  // Sincroniza los filtros con los parámetros de la URL sin recargar la página
  const filtrar = (campo: string, valor: string) => {
    const nuevos = new URLSearchParams(parametros);
    if (!valor || valor === "Todas") nuevos.delete(campo);
    else nuevos.set(campo, valor);
    setParametros(nuevos, { replace: true });
  };

  // Filtra los productos según la categoría seleccionada y el texto ingresado
  const visibles = datos.productos.filter(
    (p) =>
      (categoria === "Todas" || p.categoria === categoria) &&
      p.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()),
  );

  return (
    <main className="container py-4">
      <section className="mb-4">
        <p className="categoria">CATÁLOGO</p>
        <h1>Productos</h1>
        <p>Consolas, videojuegos y accesorios de demostración.</p>
      </section>

      {/* Panel de filtros y búsqueda */}
      <section
        aria-label="Buscar y filtrar productos"
        className="panel p-4 mb-4"
      >
        <div className="busqueda-grid">
          <div>
            <label htmlFor="buscar-producto">Buscar por nombre</label>
            <input
              id="buscar-producto"
              className="form-control"
              value={busqueda}
              onChange={(e) => filtrar("buscar", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="filtro-categoria">Categoría</label>
            <select
              id="filtro-categoria"
              className="form-select"
              value={categoria}
              onChange={(e) => filtrar("categoria", e.target.value)}
            >
              {[...new Set([...categorias, categoria])].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <p role="status">{visibles.length} productos</p>
        </div>
      </section>

      {/* Grilla responsiva de tarjetas de productos */}
      <Contenedor clase="productos-grid">
        {visibles.length ? (
          visibles.map((p) => (
            <Tarjeta
              key={p.codigo}
              producto={p}
              alAgregarCarrito={(producto) => agregar(producto.codigo)}
            />
          ))
        ) : (
          <p>No se encontraron productos con esos criterios.</p>
        )}
      </Contenedor>
    </main>
  );
}
