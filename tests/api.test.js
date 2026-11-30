import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";

// CONFIGURACIÓN: modificar datos, rutas y resultados esperados.
// Cada paso indica nombre, método, ruta, body opcional, status y check opcional.
const turno = { dni: "38456123", paciente: "Laura Gómez", especialidad: "CARDIOLOGIA", fecha: "2026-08-10" };
let id;
const steps = [
  { name: "Alta", method: "POST", path: "/turnos", body: turno, status: 201, check: data => { id = data.id; assert.ok(id); assert.equal(data.estado, "CONFIRMADO"); } },
  { name: "Duplicado", method: "POST", path: "/turnos", body: turno, status: 409 },
  { name: "Segundo", method: "POST", path: "/turnos", body: { ...turno, dni: "38456124" }, status: 201 },
  { name: "Tercero", method: "POST", path: "/turnos", body: { ...turno, dni: "38456125" }, status: 201 },
  { name: "Cupo agotado", method: "POST", path: "/turnos", body: { ...turno, dni: "38456126" }, status: 409 },
  { name: "Filtros", method: "GET", path: "/turnos?especialidad=CARDIOLOGIA&fecha=2026-08-10", status: 200, check: data => assert.equal(data.length, 3) },
  { name: "Cancelar", method: "DELETE", path: () => "/turnos/" + id, status: 204 },
  { name: "No existe", method: "DELETE", path: () => "/turnos/" + id, status: 404 },
  { name: "Cupo liberado", method: "POST", path: "/turnos", body: turno, status: 201 },
  { name: "DNI inválido", method: "POST", path: "/turnos", body: { ...turno, dni: "abc" }, status: 400 }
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
