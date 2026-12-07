import { expect, test } from "@playwright/test";

/** Comprueba el comportamiento indicado en el nombre del caso sin depender de datos de otra prueba. */
test("registra la compra desde la web y la recupera desde PostgreSQL", async ({ page }, testInfo) => {
  const codigoEsperado = "IT-POSTGRES-1";
  const correoCliente = "cliente.integracion@example.com";

  // El administrador crea un producto real en productos-service.
  await page.goto("/login");
  await page.getByLabel("Correo electrónico", { exact: true }).fill("admin@sikosis.cl");
  await page.getByLabel("Contraseña", { exact: true }).fill("IntegrationAdmin123!");
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/productos/nuevo");
  await page.getByLabel("Código", { exact: true }).fill(codigoEsperado);
  await page.getByLabel("Nombre", { exact: true }).fill("Producto PostgreSQL integración");
  await page.getByLabel("Categoría", { exact: true }).selectOption("Videojuegos");
  await page.getByLabel("Precio", { exact: true }).fill("9900");
  await page.getByLabel("Stock", { exact: true }).fill("3");
  await page.getByRole("button", { name: "Guardar producto" }).click();
  await expect(page.getByRole("row").filter({ hasText: codigoEsperado })).toBeVisible();

  // El registro crea el cliente en usuarios-service; la recarga renueva el JWT
  // y recupera de nuevo el perfil desde el backend.
  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  await page.goto("/registro");
  await page.getByLabel("RUN", { exact: true }).fill("123456785");
  await page.getByLabel("Nombre", { exact: true }).fill("Cliente Integración");
  await page.getByLabel("Apellidos", { exact: true }).fill("Prueba PostgreSQL");
  await page.getByLabel("Fecha de nacimiento", { exact: true }).fill("2001-01-01");
  await page.getByLabel("Dirección", { exact: true }).fill("Calle de integración 123");
  await page.getByLabel("Región", { exact: true }).selectOption("Metropolitana de Santiago");
  await page.getByLabel("Comuna", { exact: true }).selectOption("Santiago");
  await page.getByLabel("Correo electrónico", { exact: true }).fill(correoCliente);
  await page.getByLabel("Contraseña", { exact: true }).fill("ClienteIntegracion123!");
  await page.getByLabel("Repetir contraseña", { exact: true }).fill("ClienteIntegracion123!");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page).toHaveURL(/\/cliente$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: /Mi cuenta|Mis compras/ })).toBeVisible();

  // El pedido se guarda en ordenes-service y sigue presente tras volver a consultar.
  await page.goto(`/productos/${codigoEsperado}`);
  await page.getByRole("button", { name: "Añadir al carrito" }).click();
  await page.goto("/carrito");
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Confirmar pedido de prueba" }).click();
  await expect(page.getByRole("heading", { name: "Tu carrito está vacío" })).toBeVisible();
  await page.goto("/cliente");
  await expect(page.locator("#mis-compras")).toContainText("DINO-");
  await page.reload();
  await expect(page.locator("#mis-compras")).toContainText("DINO-");
  await testInfo.attach("pedido-recuperado-desde-postgresql", {
    body: await page.screenshot({ fullPage: true }),
    contentType: "image/png",
  });

  // El administrador edita y elimina el producto desde el panel; los cambios
  // se reflejan nuevamente al consultar el catálogo persistido.
  await page.evaluate(() => sessionStorage.clear());
  await page.goto("/login");
  await page.getByLabel("Correo electrónico", { exact: true }).fill("admin@sikosis.cl");
  await page.getByLabel("Contraseña", { exact: true }).fill("IntegrationAdmin123!");
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/productos");
  let filaProducto = page.getByRole("row").filter({ hasText: codigoEsperado });
  await expect(filaProducto).toBeVisible();
  await filaProducto.getByRole("link", { name: "Editar" }).click();
  await expect(page.getByRole("heading", { name: "Editar producto" })).toBeVisible();
  await page.getByLabel("Nombre", { exact: true }).fill("Producto PostgreSQL integración actualizado");
  await page.getByRole("button", { name: "Guardar producto" }).click();
  filaProducto = page.getByRole("row").filter({ hasText: codigoEsperado });
  await expect(filaProducto).toContainText("Producto PostgreSQL integración actualizado");
  await filaProducto.getByRole("button", { name: "Eliminar" }).click();
  await expect(page.getByRole("status")).toContainText("Producto eliminado");
  await expect(page.getByRole("row").filter({ hasText: codigoEsperado })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("row").filter({ hasText: codigoEsperado })).toHaveCount(0);
});

/** Comprueba el comportamiento indicado en el nombre del caso sin depender de datos de otra prueba. */
test("un contacto enviado desde el formulario aparece en el panel administrativo", async ({ page }, testInfo) => {
  const asunto = `Integración ${Date.now()}`;
  await page.goto("/contacto");
  await page.getByLabel("Nombre", { exact: true }).fill(asunto);
  await page.getByLabel("Comentario", { exact: true }).fill("Mensaje real guardado en la base aislada.");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(page.getByRole("status")).toContainText("Mensaje guardado");

  await page.goto("/login");
  await page.getByLabel("Correo electrónico", { exact: true }).fill("admin@sikosis.cl");
  await page.getByLabel("Contraseña", { exact: true }).fill("IntegrationAdmin123!");
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/mensajes");
  await expect(page.getByRole("heading", { name: asunto })).toBeVisible();
  await testInfo.attach("mensaje-visible-en-administracion", {
    body: await page.screenshot({ fullPage: true }),
    contentType: "image/png",
  });
});
