import { test, expect, type Page } from "@playwright/test";

async function ingresar(
  page: Page,
  correo = "cliente@gmail.com",
  clave = "Cliente123",
) {
  await page.goto("/login");
  await page.getByLabel("Correo electrónico", { exact: true }).fill(correo);
  await page.getByLabel("Contraseña", { exact: true }).fill(clave);
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
}
async function registrar(page: Page, correo = "prueba@gmail.com") {
  await page.goto("/registro");
  await page.getByLabel("RUN (sin puntos ni guion)").fill("123456785");
  await page.getByLabel("Correo electrónico", { exact: true }).fill(correo);
  await page.getByLabel("Nombre", { exact: true }).fill("Persona");
  await page.getByLabel("Apellidos").fill("Prueba");
  await page
    .getByLabel("Dirección", { exact: true })
    .fill("Calle de prueba 123");
  await page
    .getByLabel("Región", { exact: true })
    .selectOption("Metropolitana de Santiago");
  await page.getByLabel("Comuna", { exact: true }).selectOption("Santiago");
  await page.getByLabel("Contraseña", { exact: true }).fill("Prueba123");
  await page.getByLabel("Confirmar contraseña").fill("Prueba123");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
}

test("rutas, navbar activo, historial y detalle directo sin recargar", async ({
  page,
}) => {
  const errores: string[] = [];
  page.on("pageerror", (error) => errores.push(error.message));
  await page.goto("/");
  // Un marcador del documento se pierde si un enlace provoca una recarga completa.
  await page.evaluate(() => {
    document.documentElement.dataset.prueba = "mismo-documento";
  });
  await page
    .getByRole("navigation", { name: "Navegación principal" })
    .getByRole("link", { name: "Productos", exact: true })
    .click();
  await expect(page).toHaveURL(/\/productos$/);
  await expect(page.locator('header a[aria-current="page"]')).toHaveText(
    "Productos",
  );
  await page.getByRole("link", { name: "Ver detalle" }).first().click();
  await expect(page).toHaveURL(/\/productos\/control$/);
  expect(
    await page.evaluate(() => document.documentElement.dataset.prueba),
  ).toBe("mismo-documento");
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Productos", exact: true }),
  ).toBeVisible();
  await page.goForward();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Control inalámbrico" }),
  ).toBeVisible();
  await page.goto("/productos/inexistente");
  await expect(
    page.getByRole("heading", { name: "Producto no encontrado" }),
  ).toBeVisible();
  await page.goto("/no-existe");
  await expect(
    page.getByRole("heading", { name: "Página no encontrada" }),
  ).toBeVisible();
  expect(errores).toEqual([]);
});

test("carrito persistente, fusión, stock y pedido con copia de entrega", async ({
  page,
}) => {
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto("/productos/control");
  await page.getByLabel("Cantidad", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Añadir al carrito" }).click();
  await page.reload();
  await expect(
    page.getByRole("link", { name: "Carrito (2)", exact: true }),
  ).toBeVisible();
  await ingresar(page);
  await expect(page).toHaveURL(/\/cliente$/);
  await page.goto("/carrito");
  await expect(page.getByLabel("Cantidad de Control inalámbrico")).toHaveValue(
    "2",
  );
  await page.getByLabel("Cantidad de Control inalámbrico").fill("13");
  await expect(page.getByRole("alert")).toContainText("stock disponible");
  await expect(page.getByLabel("Cantidad de Control inalámbrico")).toHaveValue(
    "2",
  );
  await page
    .getByRole("button", { name: "Confirmar pedido de prueba" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Tu carrito está vacío" }),
  ).toBeVisible();
  const datos = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("sikosis-datos-v1")!),
  );
  expect(
    datos.productos.find((p: { codigo: string }) => p.codigo === "control")
      .stock,
  ).toBe(10);
  expect(datos.ordenes[0].total).toBe(109980);
  expect(datos.ordenes[0].entrega.direccion).toBe(
    "Dirección de demostración 3",
  );
  expect(datos.carritos.visitante).toEqual([]);
  await page.goto("/cliente");
  await page
    .getByLabel("Dirección", { exact: true })
    .fill("Dirección posterior 99");
  await page
    .getByRole("button", { name: "Guardar datos", exact: true })
    .click();
  await page.getByText("Ver detalle de la compra", { exact: true }).click();
  await expect(page.locator("#mis-compras")).toContainText(
    "Dirección de demostración 3",
  );
  await page.reload();
  await expect(page.getByLabel("Dirección", { exact: true })).toHaveValue(
    "Dirección posterior 99",
  );
});

test("registro, duplicados, regiones y actualización del correo", async ({
  page,
}) => {
  await registrar(page);
  await expect(page.getByRole("status")).toContainText("Cuenta creada");
  await registrar(page);
  await expect(page.getByRole("alert")).toContainText("RUN o correo");
  await ingresar(page, "prueba@gmail.com", "Prueba123");
  await expect(page).toHaveURL(/\/cliente$/);
  await page
    .getByLabel("Región", { exact: true })
    .selectOption("Arica y Parinacota");
  await expect(page.getByLabel("Comuna", { exact: true })).toHaveValue("");
  await page
    .getByRole("button", { name: "Guardar datos", exact: true })
    .click();
  await expect(
    page.getByText("Selecciona una comuna de esa región.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Nuevo correo electrónico").fill("cambiado@gmail.com");
  await page.getByLabel("Contraseña actual", { exact: true }).fill("Prueba123");
  await page.getByLabel("Nueva contraseña (opcional)").fill("Nueva123");
  await page.getByLabel("Repetir nueva contraseña").fill("Nueva123");
  await page
    .getByRole("button", { name: "Guardar correo y contraseña" })
    .click();
  await expect(page.getByRole("status")).toContainText("Cuenta actualizada");
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await ingresar(page, "cambiado@gmail.com", "Nueva123");
  await expect(page).toHaveURL(/\/cliente$/);
});

test("contacto guardado, administración de productos y borrado sin perder órdenes", async ({
  page,
}) => {
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto("/contacto");
  await page.getByLabel("Nombre", { exact: true }).fill("Consulta prueba");
  await page.getByLabel("Comentario").fill("   ");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(
    page.getByText("Completa este campo.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Comentario").fill("¿Hay disponibilidad?");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(page.getByRole("status")).toContainText("Mensaje guardado");
  await ingresar(page, "admin@duoc.cl", "Admin123");
  await page.goto("/admin/mensajes");
  await expect(
    page.getByRole("heading", { name: "Consulta prueba" }),
  ).toBeVisible();
  await page.goto("/admin/productos/nuevo");
  await page.getByLabel("Nombre", { exact: true }).fill("Producto prueba");
  await page.getByLabel("Precio", { exact: true }).fill("10.5");
  await page.getByLabel("Stock", { exact: true }).fill("4");
  await page.getByRole("button", { name: "Guardar producto" }).click();
  await expect(page).toHaveURL(/\/admin\/productos$/);
  let fila = page.getByRole("row").filter({ hasText: "Producto prueba" });
  await fila.getByRole("link", { name: "Editar" }).click();
  await page.getByLabel("Stock", { exact: true }).fill("3");
  await page.getByRole("button", { name: "Guardar producto" }).click();
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await ingresar(page);
  await page.goto("/productos/PROD-1");
  await page.getByRole("button", { name: "Añadir al carrito" }).click();
  await page.goto("/carrito");
  await page
    .getByRole("button", { name: "Confirmar pedido de prueba" })
    .click();
  await page.goto("/productos/PROD-1");
  await page.getByRole("button", { name: "Añadir al carrito" }).click();
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await ingresar(page, "admin@duoc.cl", "Admin123");
  await page.goto("/admin/productos");
  fila = page.getByRole("row").filter({ hasText: "Producto prueba" });
  await fila.getByRole("button", { name: "Eliminar" }).click();
  await expect(fila).toHaveCount(0);
  const datos = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("sikosis-datos-v1")!),
  );
  expect(datos.ordenes[0].items[0].nombre).toBe("Producto prueba");
  expect(datos.ordenes[0].total).toBe(10.5);
  expect(datos.carritos["cliente@gmail.com"]).toEqual([]);
});

test("restricciones por ruta y vendedor de solo lectura", async ({ page }) => {
  await page.goto("/admin/usuarios");
  await expect(
    page.getByRole("heading", { name: "Acceso restringido" }),
  ).toBeVisible();
  await ingresar(page, "vendedor@duoc.cl", "Venta123");
  await expect(page).toHaveURL(/\/admin\/productos$/);
  await expect(page.getByRole("link", { name: "Nuevo producto" })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("button", { name: "Eliminar", exact: true }),
  ).toHaveCount(0);
  for (const ruta of [
    "/admin/usuarios",
    "/admin/mensajes",
    "/admin/productos/nuevo",
    "/admin/productos/control/editar",
    "/cliente",
  ]) {
    await page.goto(ruta);
    await expect(
      page.getByRole("heading", { name: "Acceso restringido" }),
    ).toBeVisible();
  }
  await page.goto("/admin/ordenes");
  await expect(
    page.getByRole("heading", { name: "Órdenes de demostración" }),
  ).toBeVisible();
});

test("almacenamiento corrupto o sin espacio no anuncia éxito ni destruye datos", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem("sikosis-datos-v1", "{corrupto"),
  );
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("No se pudieron leer");
  await page.goto("/productos/control");
  await page.getByRole("button", { name: "Añadir al carrito" }).click();
  expect(
    await page.evaluate(() => localStorage.getItem("sikosis-datos-v1")),
  ).toBe("{corrupto");
  await page.evaluate(() => localStorage.removeItem("sikosis-datos-v1"));
  await page.reload();
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error("Sin espacio de prueba");
    };
  });
  await page.getByRole("button", { name: "Añadir al carrito" }).click();
  await expect(page.getByRole("alert")).toContainText("Sin espacio");
  await expect(
    page.getByRole("link", { name: "Carrito (0)", exact: true }),
  ).toBeVisible();
});

test("catálogo se actualiza entre pestañas y cabe en pantalla móvil", async ({
  page,
  context,
}) => {
  await page.goto("/productos");
  const admin = await context.newPage();
  await ingresar(admin, "admin@duoc.cl", "Admin123");
  await admin.goto("/admin/productos/control/editar");
  await admin.getByLabel("Nombre", { exact: true }).fill("Control actualizado");
  await admin.getByRole("button", { name: "Guardar producto" }).click();
  await expect(
    page.getByRole("heading", { name: "Control actualizado", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Carrito (0)", exact: true }),
  ).toHaveCSS("background-color", "rgb(0, 184, 63)");
  await page.setViewportSize({ width: 375, height: 812 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/catalogo-movil.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.screenshot({
    path: "test-results/catalogo-escritorio.png",
    fullPage: true,
  });
});

test("administrador crea usuarios, cambia perfiles y no puede desactivarse", async ({
  page,
}) => {
  await ingresar(page, "admin@duoc.cl", "Admin123");
  await page.goto("/admin/usuarios/nuevo");
  await page.getByLabel("RUN (sin puntos ni guion)").fill("123456785");
  await page
    .getByLabel("Correo electrónico", { exact: true })
    .fill("nuevo@gmail.com");
  await page.getByLabel("Nombre", { exact: true }).fill("Nueva cuenta");
  await page.getByLabel("Apellidos").fill("Prueba");
  await page.getByLabel("Dirección", { exact: true }).fill("Calle 123");
  await page
    .getByLabel("Región", { exact: true })
    .selectOption("Metropolitana de Santiago");
  await page.getByLabel("Comuna", { exact: true }).selectOption("Santiago");
  await page.getByLabel("Contraseña", { exact: true }).fill("Nueva123");
  await page.getByLabel("Confirmar contraseña").fill("Nueva123");
  await page
    .getByRole("button", { name: "Guardar datos", exact: true })
    .click();
  await expect(page).toHaveURL(/\/admin\/usuarios$/);
  await page
    .getByRole("row")
    .filter({ hasText: "nuevo@gmail.com" })
    .getByRole("link", { name: "Editar" })
    .click();
  await expect(
    page.getByLabel("Correo electrónico", { exact: true }),
  ).toHaveAttribute("readonly", "");
  await page.getByLabel("Perfil", { exact: true }).selectOption("Vendedor");
  await page.getByLabel("Estado", { exact: true }).selectOption("Desactivado");
  await page
    .getByRole("button", { name: "Guardar datos", exact: true })
    .click();
  await expect(
    page.getByRole("row").filter({ hasText: "nuevo@gmail.com" }),
  ).toContainText("Desactivado");
  await page.goto("/admin/usuarios/admin%40duoc.cl/editar");
  await page.getByLabel("Estado", { exact: true }).selectOption("Desactivado");
  await page
    .getByRole("button", { name: "Guardar datos", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Conserva tu propia cuenta activa",
  );
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await ingresar(page, "nuevo@gmail.com", "Nueva123");
  await expect(page.getByRole("alert")).toContainText("cuenta desactivada");
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("sikosis-datos-v1")!).usuarios.find(
          (u: { correo: string }) => u.correo === "nuevo@gmail.com",
        ).clave,
    ),
  ).toBe("Nueva123");
});
