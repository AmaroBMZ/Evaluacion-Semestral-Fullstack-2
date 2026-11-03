import { useSearchParams } from "react-router-dom";
import Tarjeta from "../components/Tarjeta";
import Contenedor from "../components/Contenedor";
import { useTienda } from "../estado/TiendaContexto";

export default function Productos() {
  const { datos, agregar } = useTienda();
  const [parametros, setParametros] = useSearchParams();
  const categorias = [
    "Todas",
    ...new Set(datos.productos.map((p) => p.categoria)),
  ];
  const categoria = parametros.get("categoria") ?? "Todas";
  const busqueda = parametros.get("buscar") ?? "";
  // La URL conserva filtros al ir al detalle, recargar o usar Atrás/Adelante.
  const filtrar = (campo: string, valor: string) => {
    const nuevos = new URLSearchParams(parametros);
    if (!valor || valor === "Todas") nuevos.delete(campo);
    else nuevos.set(campo, valor);
    setParametros(nuevos, { replace: true });
  };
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
