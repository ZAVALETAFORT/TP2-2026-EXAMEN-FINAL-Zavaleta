import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";

// CONFIGURACIÓN: modificar datos, rutas y resultados esperados.
// Cada paso indica nombre, método, ruta, body opcional, status y check opcional.
const ticket = { clienteEmail: "soporte@empresa.com", categoria: "SOFTWARE", descripcion: "Falla de aplicación", usuariosAfectados: 9 };
let id;
const steps = [
  { name: "Normal", method: "POST", path: "/tickets", body: ticket, status: 201, check: data => assert.equal(data.prioridad, "NORMAL") },
  { name: "Alta", method: "POST", path: "/tickets", body: { ...ticket, usuariosAfectados: 10 }, status: 201, check: data => assert.equal(data.prioridad, "ALTA") },
  { name: "Crítica por cantidad", method: "POST", path: "/tickets", body: { ...ticket, usuariosAfectados: 50 }, status: 201, check: data => assert.equal(data.prioridad, "CRITICA") },
  { name: "Crítica por categoría", method: "POST", path: "/tickets", body: { ...ticket, categoria: "INFRAESTRUCTURA" }, status: 201, check: data => { id = data.id; assert.equal(data.prioridad, "CRITICA"); assert.equal(data.estado, "ABIERTO"); } },
  { name: "Filtros", method: "GET", path: "/tickets?prioridad=CRITICA&estado=ABIERTO", status: 200, check: data => assert.equal(data.length, 2) },
  { name: "En progreso", method: "PATCH", path: () => "/tickets/" + id, body: { estado: "EN_PROGRESO" }, status: 200, check: data => assert.equal(data.estado, "EN_PROGRESO") },
  { name: "Resolver", method: "PATCH", path: () => "/tickets/" + id, body: { estado: "RESUELTO" }, status: 200, check: data => assert.equal(data.estado, "RESUELTO") },
  { name: "No reabrir", method: "PATCH", path: () => "/tickets/" + id, body: { estado: "EN_PROGRESO" }, status: 400 },
  { name: "Inexistente", method: "PATCH", path: "/tickets/no-existe", body: { estado: "RESUELTO" }, status: 404 },
  { name: "Email inválido", method: "POST", path: "/tickets", body: { ...ticket, clienteEmail: "incorrecto" }, status: 400 }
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
