# Sikosis Gaming Frontend

Frontend React + TypeScript conectado a los microservicios Spring Boot.

## Inicio local

1. Levanta el backend desde `ms-fullstack2` con `docker compose up --build -d`.
2. Copia `.env.example` a `.env` si necesitas cambiar las URL de las API.
3. En esta carpeta ejecuta `npm install` y `npm run dev`.
4. Abre la dirección que muestra Vite (normalmente `http://localhost:5173`).

El catálogo, las cuentas, los pedidos y los mensajes se cargan o guardan mediante las API. El carrito y el token temporal de acceso se mantienen en `localStorage` y `sessionStorage`, respectivamente; el token se elimina al cerrar sesión o cerrar la pestaña.

El registro crea clientes. Las cuentas de administrador y vendedor iniciales se crean desde las variables locales del backend. No se muestran credenciales de demostración en esta interfaz.
