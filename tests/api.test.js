import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";

// CONFIGURACIÓN: modificar datos, rutas y resultados esperados.
// Cada paso indica nombre, método, ruta, body opcional, status y check opcional.
const origen = { alias: "juan.perez.mp", titular: "Juan", saldoInicial: 1200000 };
const destino = { alias: "ana.garcia.mp", titular: "Ana", saldoInicial: 0 };
const transferencia = { aliasOrigen: origen.alias, aliasDestino: destino.alias, monto: 500000 };
const steps = [
  { name: "Cuenta origen", method: "POST", path: "/cuentas", body: origen, status: 201 },
  { name: "Cuenta destino", method: "POST", path: "/cuentas", body: destino, status: 201 },
  { name: "Alias duplicado", method: "POST", path: "/cuentas", body: origen, status: 409 },
  { name: "Cuenta inexistente", method: "POST", path: "/transferencias", body: { ...transferencia, aliasDestino: "no.existe" }, status: 404 },
  { name: "Misma cuenta", method: "POST", path: "/transferencias", body: { ...transferencia, aliasDestino: origen.alias }, status: 400 },
  { name: "Fondos insuficientes", method: "POST", path: "/transferencias", body: { ...transferencia, monto: 1200001 }, status: 400 },
  { name: "Monto inválido", method: "POST", path: "/transferencias", body: { ...transferencia, monto: 0 }, status: 400 },
  { name: "Límite normal", method: "POST", path: "/transferencias", body: transferencia, status: 201, check: data => assert.equal(data.estado, "CONFIRMADA") },
  { name: "Sospechosa", method: "POST", path: "/transferencias", body: { ...transferencia, monto: 500001 }, status: 201, check: data => assert.equal(data.estado, "SOSPECHOSA") },
  { name: "Saldo origen", method: "GET", path: "/cuentas/" + origen.alias, status: 200, check: data => assert.equal(data.saldo, 199999) },
  { name: "Saldo destino", method: "GET", path: "/cuentas/" + destino.alias, status: 200, check: data => assert.equal(data.saldo, 1000001) },
  { name: "Auditoría", method: "GET", path: "/auditoria/sospechosas", status: 200, check: data => assert.equal(data.length, 1) }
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
