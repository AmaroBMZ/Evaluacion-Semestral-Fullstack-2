import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// Bootstrap primero; los estilos propios importados por App deben prevalecer.
import "bootstrap/dist/css/bootstrap.min.css";
import App from "./App";
import TiendaProveedor from "./estado/TiendaProveedor";

// Punto de entrada: React se monta en #root de index.html.
// BrowserRouter permite rutas y enlaces; TiendaProveedor comparte los datos entre páginas.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <TiendaProveedor>
        <App />
      </TiendaProveedor>
    </BrowserRouter>
  </StrictMode>,
);
