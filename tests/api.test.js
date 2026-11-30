import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";

// CONFIGURACIÓN: modificar datos, rutas y resultados esperados.
// Cada paso indica nombre, método, ruta, body opcional, status y check opcional.
const ingreso = { sku: "PRD99A", nombre: "Teclado Mecánico", tipo: "INGRESO", cantidad: 10 };
const egreso = { sku: ingreso.sku, tipo: "EGRESO", cantidad: 5 };
const steps = [
  { name: "Egreso inexistente", method: "POST", path: "/movimientos", body: egreso, status: 404 },
  { name: "Nombre requerido al alta", method: "POST", path: "/movimientos", body: { ...ingreso, nombre: undefined }, status: 400 },
  { name: "Alta", method: "POST", path: "/movimientos", body: ingreso, status: 201, check: data => assert.equal(data.stockActual, 10) },
  { name: "Stock insuficiente", method: "POST", path: "/movimientos", body: { ...egreso, cantidad: 11 }, status: 400 },
  { name: "Límite 5", method: "POST", path: "/movimientos", body: egreso, status: 200, check: data => assert.equal(data.alertaReposicion, null) },
  { name: "Stock crítico", method: "POST", path: "/movimientos", body: { ...egreso, cantidad: 2 }, status: 200, check: data => { assert.equal(data.stockActual, 3); assert.equal(data.alertaReposicion, "STOCK CRITICO: Menos de 5 unidades"); } },
  { name: "Productos", method: "GET", path: "/productos", status: 200, check: data => assert.equal(data[0].stockActual, 3) },
  { name: "Reponer", method: "POST", path: "/movimientos", body: { ...ingreso, nombre: undefined }, status: 200 },
  { name: "Historial", method: "GET", path: "/alertas-stock", status: 200, check: data => assert.equal(data.length, 1) },
  { name: "Cantidad inválida", method: "POST", path: "/movimientos", body: { ...egreso, cantidad: 0 }, status: 400 }
];

// MOTOR COMÚN: no necesita cambios al adaptar otra consigna.
// Inicia una API aislada en un puerto libre y ejecuta las solicitudes en orden.
test("Flujo de la API", async t => {
  const app = express();
  app.use(express.json());
  app.use(buildContainer());
  app.use(errorHandler);
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise(resolve => server.close(resolve)));
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  const baseUrl = "http://127.0.0.1:" + server.address().port;

  for (const step of steps) {
    const path = typeof step.path === "function" ? step.path() : step.path;
    const response = await fetch(baseUrl + path, {
      method: step.method,
      headers: { "Content-Type": "application/json" },
      body: step.body === undefined ? undefined : JSON.stringify(step.body)
    });
    const data = response.status === 204 ? null : await response.json();
    assert.equal(response.status, step.status, step.name);
    if (step.status >= 400) assert.equal(typeof data.errorMsg, "string", step.name);
    step.check?.(data);
  }
});
