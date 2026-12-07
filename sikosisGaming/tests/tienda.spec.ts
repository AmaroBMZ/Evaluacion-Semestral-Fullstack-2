/** Pruebas de interfaz con respuestas simuladas para verificar navegación y operaciones del usuario. */
import { test, expect, type Page, type Route } from "@playwright/test";

type Rol = "ROLE_CLIENTE" | "ROLE_ADMIN" | "ROLE_VENDEDOR";
type Usuario = {
  id: number; run: string; nombre: string; apellidos: string; correo: string;
  telefono: string; direccion: string; region: string; comuna: string;
  nacimiento: string; activo: boolean; rol: Rol; password: string;
};
type Producto = {
  id: number; codigo: string; nombre: string; categoria: string;
  descripcion: string; precio: number; stock: number; critico: number | null;
  urlImagen: string; altImagen: string;
};

// Cada prueba usa una API simulada en memoria. No conecta ni escribe en PostgreSQL.
async function prepararApi(page: Page) {
  const productos: Producto[] = [{
    id: 1, codigo: "101", nombre: "Control inalámbrico", categoria: "Accesorios",
    descripcion: "Control para consola", precio: 54990, stock: 12, critico: 2,
    urlImagen: "/imagenes/control.jpg", altImagen: "Control inalámbrico",
  }];
  const usuarios: Usuario[] = [
    { id: 1, run: "111111111", nombre: "Cliente", apellidos: "Prueba", correo: "cliente@gmail.com", telefono: "", direccion: "Dirección de prueba 3", region: "Metropolitana de Santiago", comuna: "Santiago", nacimiento: "2000-01-01", activo: true, rol: "ROLE_CLIENTE", password: "ClienteSeguro123!" },
    { id: 2, run: "222222222", nombre: "Admin", apellidos: "Prueba", correo: "admin@duoc.cl", telefono: "", direccion: "Dirección Admin 1", region: "Metropolitana de Santiago", comuna: "Santiago", nacimiento: "1980-01-01", activo: true, rol: "ROLE_ADMIN", password: "AdminSeguro123!" },
    { id: 3, run: "333333333", nombre: "Vendedor", apellidos: "Prueba", correo: "vendedor@duoc.cl", telefono: "", direccion: "Dirección Vendedor 1", region: "Metropolitana de Santiago", comuna: "Santiago", nacimiento: "1985-01-01", activo: true, rol: "ROLE_VENDEDOR", password: "VendedorSeguro123!" },
  ];
  const ordenes: Array<Record<string, unknown>> = [];
  const mensajes: Array<Record<string, unknown>> = [];
  const tokens = new Map<string, Usuario>();
  let nextUserId = 4;
  let nextProductId = 2;
  let nextOrderId = 1;
  let nextMessageId = 1;
  const json = (route: Route, status: number, data: unknown) =>
    route.fulfill({ status, contentType: "application/json", body: JSON.stringify(data) });
  const error = (route: Route, status: number, message: string) =>
    json(route, status, { message });
  const autenticado = (route: Route) => {
    const bearer = route.request().headers().authorization?.replace(/^Bearer\s+/i, "");
    return bearer ? tokens.get(bearer) : undefined;
  };
  const usuarioPublico = (u: Usuario) => {
    const publico = { ...u };
    delete publico.password;
    return publico;
  };
  const respuestaAuth = (u: Usuario) => {
    const token = `test-token-${u.id}`;
    tokens.set(token, u);
    const publico = usuarioPublico(u);
    return { token, tipoToken: "Bearer", usuario: publico };
  };

  await page.route(/^http:\/\/localhost:808[5678]\/api\//, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    const method = req.method();
    const body = method === "GET" ? {} : req.postDataJSON?.() ?? {};

    if (path === "/api/v1/productos" && method === "GET") return json(route, 200, productos);
    if (path === "/api/v1/productos" && method === "POST") {
      const p = { id: nextProductId++, ...body } as Producto;
      productos.push(p);
      return json(route, 201, p);
    }
    const productMatch = path.match(/^\/api\/v1\/productos\/([^/]+)$/);
    if (productMatch && method === "PUT") {
      const p = productos.find((x) => x.codigo === decodeURIComponent(productMatch[1]));
      if (!p) return error(route, 404, "Producto no encontrado.");
      Object.assign(p, body);
      return json(route, 200, p);
    }
    if (productMatch && method === "DELETE") {
      const index = productos.findIndex((x) => x.codigo === decodeURIComponent(productMatch[1]));
      if (index < 0) return error(route, 404, "Producto no encontrado.");
      productos.splice(index, 1);
      return route.fulfill({ status: 204, body: "" });
    }

    if (path === "/api/auth/login" && method === "POST") {
      const u = usuarios.find((x) => x.correo.toLowerCase() === String(body.correo).toLowerCase() && x.password === body.password && x.activo);
      return u ? json(route, 200, respuestaAuth(u)) : error(route, 401, "Correo o contraseña incorrectos.");
    }
    if (path === "/api/auth/register" && method === "POST") {
      if (usuarios.some((u) => u.correo === body.correo || u.run === body.run)) return error(route, 409, "Ese correo o RUN ya está registrado.");
      const u = { ...body, id: nextUserId++, telefono: body.telefono ?? "", activo: true, rol: "ROLE_CLIENTE", password: body.password } as Usuario;
      usuarios.push(u);
      return json(route, 201, respuestaAuth(u));
    }
    if (path === "/api/auth/refresh" && method === "POST") {
      const u = autenticado(route);
      return u ? json(route, 200, respuestaAuth(u)) : error(route, 401, "Token requerido.");
    }
    if (path === "/api/auth/me" && method === "GET") {
      const u = autenticado(route);
      if (!u) return error(route, 401, "Token requerido.");
      return json(route, 200, usuarioPublico(u));
    }
    if (path === "/api/auth/me" && method === "PUT") {
      const u = autenticado(route);
      if (!u) return error(route, 401, "Token requerido.");
      Object.assign(u, body);
      return json(route, 200, usuarioPublico(u));
    }
    if (path === "/api/auth/credentials" && method === "POST") {
      const u = autenticado(route);
      if (!u || u.password !== body.actual) return error(route, 401, "La contraseña actual no coincide.");
      u.correo = String(body.correo).toLowerCase();
      if (body.nueva) u.password = String(body.nueva);
      return json(route, 200, respuestaAuth(u));
    }
    if (path === "/api/v1/usuarios" && method === "GET") return json(route, 200, usuarios);
    if (path === "/api/v1/usuarios" && method === "POST") {
      const u = { ...body, id: nextUserId++, password: body.clave ?? "" } as Usuario;
      usuarios.push(u);
      const publico = usuarioPublico(u);
      return json(route, 201, publico);
    }
    const userMatch = path.match(/^\/api\/v1\/usuarios\/(\d+)$/);
    if (userMatch && method === "PUT") {
      const u = usuarios.find((x) => x.id === Number(userMatch[1]));
      if (!u) return error(route, 404, "Usuario no encontrado.");
      Object.assign(u, body, { password: body.clave || u.password });
      return json(route, 200, usuarioPublico(u));
    }
    if (userMatch && method === "DELETE") return route.fulfill({ status: 204, body: "" });

    if (path === "/api/v1/encomiendas" && method === "GET") return json(route, 200, ordenes);
    if (path === "/api/v1/encomiendas/mias" && method === "GET") {
      const u = autenticado(route);
      return json(route, 200, ordenes.filter((o) => o.correoCliente === u?.correo));
    }
    if (path === "/api/v1/encomiendas" && method === "POST") {
      const u = autenticado(route);
      const o = { id: nextOrderId++, codigoSeguimiento: `DINO-${nextOrderId}`, nombreCliente: body.nombreCliente, correoCliente: u?.correo ?? body.correoCliente, direccionEnvio: body.direccionEnvio, detallePedido: body.detallePedido, total: body.total, estado: "EN_RECEPCION", fechaCreacion: new Date().toISOString() };
      ordenes.push(o);
      return json(route, 201, o);
    }
    if (path === "/api/v1/mensajes" && method === "GET") return json(route, 200, mensajes);
    if (path === "/api/v1/mensajes" && method === "POST") {
      const m = { id: nextMessageId++, ...body, estado: "RECIBIDO", fechaCreacion: new Date().toISOString() };
      mensajes.push(m);
      return json(route, 201, m);
    }
    return error(route, 404, `Ruta simulada no preparada: ${method} ${path}`);
  });
}

/** Inicia sesión en el backend y guarda el token y perfil devueltos. */
async function ingresar(page: Page, correo = "cliente@gmail.com", clave = "ClienteSeguro123!") {
  await page.goto("/login");
  await page.getByLabel("Correo electrónico", { exact: true }).fill(correo);
  await page.getByLabel("Contraseña", { exact: true }).fill(clave);
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
}

/** Valida la clave y registra al cliente en el servicio de autenticación. */
async function registrar(page: Page, correo = "nuevo@gmail.com") {
  await page.goto("/registro");
  await page.getByLabel("RUN", { exact: true }).fill("123456785");
  await page.getByLabel("Correo electrónico", { exact: true }).fill(correo);
  await page.getByLabel("Nombre", { exact: true }).fill("Persona");
  await page.getByLabel("Apellidos", { exact: true }).fill("Prueba");
  await page.getByLabel("Fecha de nacimiento", { exact: true }).fill("2001-01-01");
  await page.getByLabel("Dirección", { exact: true }).fill("Calle de prueba 123");
  await page.getByLabel("Región", { exact: true }).selectOption("Metropolitana de Santiago");
  await page.getByLabel("Comuna", { exact: true }).selectOption("Santiago");
  await page.getByLabel("Contraseña", { exact: true }).fill("PruebaSegura123!");
  await page.getByLabel("Repetir contraseña", { exact: true }).fill("PruebaSegura123!");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
}

test.beforeEach(async ({ page }) => prepararApi(page));

/** Comprueba el comportamiento indicado en el nombre del caso sin depender de datos de otra prueba. */
test("navegación, filtros y detalle de catálogo", async ({ page }) => {
  const errores: string[] = [];
  page.on("pageerror", (error) => errores.push(error.message));
  await page.goto("/");
  await page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Productos", exact: true }).click();
  await expect(page).toHaveURL(/\/productos$/);
  await expect(page.getByRole("heading", { name: "Control inalámbrico" })).toBeVisible();
  await page.getByRole("link", { name: "Ver detalle" }).first().click();
  await expect(page).toHaveURL(/\/productos\/101$/);
  await expect(page.locator("main")).toContainText("54.990");
  await page.goto("/productos/inexistente");
  await expect(page.getByRole("heading", { name: "Producto no encontrado" })).toBeVisible();
  expect(errores).toEqual([]);
});

/** Comprueba el comportamiento indicado en el nombre del caso sin depender de datos de otra prueba. */
test("registro valida campos actuales, crea Cliente y rechaza duplicados", async ({ page }) => {
  await registrar(page);
  await expect(page).toHaveURL(/\/cliente$/);
  await expect(page.getByRole("status")).toContainText("Cuenta creada");
  await registrar(page);
  await expect(page.getByRole("alert")).toContainText("ya está registrado");
});

/** Comprueba el comportamiento indicado en el nombre del caso sin depender de datos de otra prueba. */
test("carrito crea pedido de prueba y aparece en compras del cliente", async ({ page }) => {
  page.on("dialog", (dialog) => dialog.accept());
  await ingresar(page);
  await page.goto("/productos/101");
  await page.getByLabel("Cantidad", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Añadir al carrito" }).click();
  await ingresar(page);
  await expect(page).toHaveURL(/\/cliente$/);
  await page.goto("/carrito");
  await expect(page.getByLabel("Cantidad de Control inalámbrico")).toHaveValue("2");
  await page.getByRole("button", { name: "Confirmar pedido de prueba" }).click();
  await expect(page.getByRole("heading", { name: "Tu carrito está vacío" })).toBeVisible();
  await page.goto("/cliente");
  await expect(page.locator("#mis-compras")).toContainText("DINO-");
  await page.getByText("Ver detalle de la compra", { exact: true }).click();
  await expect(page.locator("#mis-compras")).toContainText("Control inalámbrico");
});

/** Comprueba el comportamiento indicado en el nombre del caso sin depender de datos de otra prueba. */
test("contacto se envía y administrador gestiona productos y mensajes", async ({ page }) => {
  await page.goto("/contacto");
  await page.getByLabel("Nombre", { exact: true }).fill("Consulta de prueba");
  await page.getByLabel("Comentario").fill("¿Hay disponibilidad?");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(page.getByRole("status")).toContainText("Mensaje guardado");
  await ingresar(page, "admin@duoc.cl", "AdminSeguro123!");
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/mensajes");
  await expect(page.getByRole("heading", { name: "Consulta de prueba" })).toBeVisible();
  await page.goto("/admin/productos/nuevo");
  await page.getByLabel("Código", { exact: true }).fill("PROD-TEST");
  await page.getByLabel("Nombre", { exact: true }).fill("Producto de prueba");
  await page.getByLabel("Precio", { exact: true }).fill("12500");
  await page.getByLabel("Stock", { exact: true }).fill("4");
  await page.getByRole("button", { name: "Guardar producto" }).click();
  await expect(page).toHaveURL(/\/admin\/productos$/);
  await expect(page.getByRole("row").filter({ hasText: "Producto de prueba" })).toBeVisible();
});

/** Comprueba el comportamiento indicado en el nombre del caso sin depender de datos de otra prueba. */
test("vendedor no accede a administración restringida y catálogo se ajusta a móvil", async ({ page }) => {
  await page.goto("/admin/usuarios");
  await expect(page.getByRole("heading", { name: "Acceso restringido" })).toBeVisible();
  await ingresar(page, "vendedor@duoc.cl", "VendedorSeguro123!");
  await expect(page).toHaveURL(/\/admin\/productos$/);
  await expect(page.getByRole("link", { name: "Nuevo producto" })).toHaveCount(0);
  await page.reload();
  await expect(page).toHaveURL(/\/admin\/productos$/);
  await expect(page.getByRole("link", { name: "Nuevo producto" })).toHaveCount(0);
  await page.goto("/admin/usuarios");
  await expect(page.getByRole("heading", { name: "Acceso restringido" })).toBeVisible();
  await page.goto("/productos");
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
