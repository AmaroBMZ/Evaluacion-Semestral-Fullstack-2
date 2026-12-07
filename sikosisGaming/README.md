# Sikosis Gaming Frontend

Frontend React + TypeScript conectado a los microservicios Spring Boot.

## Inicio local

1. Levanta el backend desde `ms-fullstack2` con `docker compose up --build -d`.
2. Copia `.env.example` a `.env` si necesitas cambiar las URL de las API.
3. En esta carpeta ejecuta `npm install` y `npm run dev`.
4. Abre la dirección que muestra Vite (normalmente `http://localhost:5173`).

El catálogo, las cuentas, los pedidos y los mensajes se cargan o guardan mediante las API. El carrito se mantiene en `localStorage` y el JWT de la sesión actual en `sessionStorage`. Al recargar, el frontend pide renovar el JWT vigente y recuperar el perfil; al cerrar sesión elimina ambos valores.

El registro crea clientes. Las cuentas de administrador y vendedor iniciales se crean desde las variables locales del backend. No se muestran credenciales de demostración en esta interfaz.

## Pruebas del frontend

`npm run build` comprueba TypeScript y genera la compilación. `npm run test:unit` ejecuta seis pruebas Jasmine/Karma y genera cobertura en `coverage/html/index.html` y `coverage/lcov.info`. `npm run test:e2e` ejecuta cinco recorridos Playwright con APIs simuladas en memoria; no modifica PostgreSQL. `npm run test:integration` prueba el frontend contra los cuatro servicios y PostgreSQL temporal descritos en el README del backend; el reporte HTML y las capturas se guardan en `playwright-integration-report`.

Instala Chromium una vez con `npx playwright install chromium` si Playwright indica que el navegador no está disponible. Los artefactos de cobertura y reportes son resultados locales de ejecución y están excluidos de Git.
