// ==========================================
// PÁGINA DE BLOG (NOTICIAS Y CONSEJOS)
// ==========================================
// Presenta artículos informativos y consejos sobre gaming para la comunidad.
function Blog() {
  return (
    <main className="container py-4">
      <h1 className="text-center mb-4" id="noticias">
        Noticias y consejos
      </h1>

      {/* Artículo destacado 1 */}
      <article className="panel p-4 mb-4">
        <div className="row align-items-center g-4">
          <div className="col-md-6">
            <h2>Cómo organizar tu espacio de juego</h2>
            <p>Un escritorio ordenado ayuda a tener tus accesorios a mano.</p>
            <a className="btn boton-verde" href="#articulo-espacio">
              Leer artículo
            </a>
          </div>
          <div className="col-md-6">
            <img
              className="img-fluid foto-portada"
              src="/imagenes/setup.jpg"
              alt="Cómo organizar tu espacio de juego"
              width="640"
              height="420"
              loading="lazy"
            />
          </div>
        </div>
      </article>

      {/* Artículo destacado 2 */}
      <article className="panel p-4 mb-4">
        <div className="row align-items-center g-4">
          <div className="col-md-6">
            <h2>Control o teclado: ¿qué prefieres?</h2>
            <p>Dos formas de jugar que se adaptan a distintos gustos.</p>
            <a className="btn boton-verde" href="#articulo-control">
              Leer artículo
            </a>
          </div>
          <div className="col-md-6">
            <img
              className="img-fluid foto-portada"
              src="/imagenes/control.jpg"
              alt="Control para videojuegos"
              width="640"
              height="420"
              loading="lazy"
            />
          </div>
        </div>
      </article>

      {/* Sección con el detalle completo de los artículos */}
      <section aria-label="Artículos completos">
        <article className="panel p-4 mb-4" id="articulo-espacio">
          <h2>Cómo organizar tu espacio de juego</h2>
          <img
            className="img-fluid foto-articulo mb-3"
            src="/imagenes/setup.jpg"
            alt="Espacio de juego"
            width="640"
            height="420"
            loading="lazy"
          />
          <p>
            Antes de agregar accesorios, revisa cuánto espacio tienes. Ubica el
            monitor donde puedas verlo con comodidad y deja una zona libre para
            mover el mouse.
          </p>
          <p>
            Agrupa los cables y evita tapar las entradas de ventilación de tus
            equipos. Mantener un lugar para cada accesorio hace más sencillo
            ordenar al terminar una partida.
          </p>
          <p>
            No necesitas comprar todo al mismo tiempo. Comienza con lo que ya
            tienes y piensa qué cambio te ayudaría más: iluminación, espacio o
            una mejor ubicación del monitor.
          </p>
          <a href="#noticias">Volver a las noticias</a>
        </article>

        <article className="panel p-4 mb-4" id="articulo-control">
          <h2>Control o teclado: ¿qué prefieres?</h2>
          <img
            className="img-fluid foto-articulo mb-3"
            src="/imagenes/control.jpg"
            alt="Control para videojuegos"
            width="640"
            height="420"
            loading="lazy"
          />
          <p>
            El control reúne los botones en un dispositivo que puedes sostener con
            ambas manos. Puede resultar cómodo para juegos de carreras, deportes y
            aventuras, según las preferencias de cada persona.
          </p>
          <p>
            El teclado y el mouse ofrecen muchas teclas y un cursor para apuntar o
            seleccionar elementos. Son una alternativa habitual en juegos de
            estrategia y títulos diseñados para computador.
          </p>
          <p>
            La mejor elección depende de lo que juegues y de tu comodidad. Antes
            de elegir un accesorio, revisa que sea compatible con tu plataforma y
            que el juego permita utilizarlo.
          </p>
          <a href="#noticias">Volver a las noticias</a>
        </article>
      </section>

      {/* Sección multimedia de demostración */}
      <section className="panel p-4">
        <h2>Un vistazo a Minecraft</h2>
        <p>
          Construir, explorar y crear: conoce este juego a través de su tráiler
          oficial.
        </p>
        <div className="ratio ratio-16x9 mt-3">
          <iframe
            src="https://www.youtube-nocookie.com/embed/MmB9b5njVbA"
            title="Tráiler oficial de Minecraft"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <p className="mt-2 mb-0">
          Video del canal oficial de Minecraft. Requiere conexión. Si el
          reproductor no carga, puedes{" "}
          <a href="https://www.youtube.com/watch?v=MmB9b5njVbA">
            ver el tráiler en YouTube
          </a>
          .
        </p>
      </section>
    </main>
  );
}

export default Blog;
