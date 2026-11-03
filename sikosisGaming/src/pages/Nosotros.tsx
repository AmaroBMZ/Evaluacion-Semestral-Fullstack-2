import { Link } from "react-router-dom";
function Nosotros() {
  return (
    <main className="container py-4">
      <p className="categoria">LA TIENDA</p>
      <h1>Nosotros</h1>
      <section className="panel p-4 mb-4">
        <h2>Conoce Sikosis Gaming</h2>
        <p>
          Somos una propuesta de tienda de videojuegos, consolas y accesorios.
          Queremos reunir productos e información para quienes disfrutan jugar
          en computador o consola.
        </p>
        <p>
          Buscamos que encontrar un accesorio sea sencillo: ver su imagen,
          revisar sus características y conocer su precio en un mismo lugar.
        </p>
      </section>
      <section className="panel p-4">
        <h2>Nuestro equipo</h2>
        <p>
          Este proyecto es desarrollado por Amaro Barria y Felipe Hernández,
          estudiantes de Analista Programador.
        </p>
        <p>
          Estamos aprendiendo a organizar contenido con React, darle estilo con
          CSS y programar la interacción con TypeScript.
        </p>
        <h3 className="h5 mt-4">Qué queremos ofrecer</h3>
        <p>
          Una experiencia clara para explorar productos y conocer sus
          características.
        </p>
        <Link className="btn boton-verde mt-2" to="/contacto">
          Ir a contacto
        </Link>
      </section>
    </main>
  );
}
export default Nosotros;
