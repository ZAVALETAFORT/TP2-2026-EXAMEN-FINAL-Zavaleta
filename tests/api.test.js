import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";

// CONFIGURACIÓN: modificar datos, rutas y resultados esperados.
// Cada paso indica nombre, método, ruta, body opcional, status y check opcional.
const lectura = { patente: "AE452KL", velocidad: 125, combustible: 10, timestamp: "2026-07-15T14:20:00Z" };
const steps = [
  { name: "Dos incidentes", method: "POST", path: "/telemetria", body: lectura, status: 200, check: data => assert.deepEqual(data.incidentes, ["EXCESO DE VELOCIDAD", "COMBUSTIBLE BAJO"]) },
  { name: "Límites sin incidente", method: "POST", path: "/telemetria", body: { ...lectura, velocidad: 110, combustible: 15 }, status: 200, check: data => assert.deepEqual(data.incidentes, []) },
  { name: "Última lectura", method: "GET", path: "/vehiculos", status: 200, check: data => { assert.equal(data.length, 1); assert.equal(data[0].velocidad, 110); } },
  { name: "Historial", method: "GET", path: "/vehiculos/AE452KL/incidentes", status: 200, check: data => assert.equal(data.length, 2) },
  { name: "Patente desconocida", method: "GET", path: "/vehiculos/ZZ999ZZ/incidentes", status: 404 },
  { name: "Combustible inválido", method: "POST", path: "/telemetria", body: { ...lectura, combustible: 101 }, status: 400 }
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
