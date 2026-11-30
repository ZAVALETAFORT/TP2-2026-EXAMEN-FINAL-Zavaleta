import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";

// Datos de prueba: modificar según la consigna.
const tarjeta = {"numeroTarjeta":"123456789012","saldoInicial":800};
const viaje = {"numeroTarjeta":"123456789012","estacion":"RETIRO","timestamp":"2026-07-15T08:30:00Z"};

// Inicia una API independiente, sin ocupar el puerto de desarrollo.
async function setup(t) {
  const app = express();
  app.use(express.json());
  app.use(buildContainer());
  app.use(errorHandler);

  const server = await new Promise((resolve, reject) => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
    listener.once("error", reject);
  });
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const baseUrl = "http://127.0.0.1:" + server.address().port;
  return async (method, path, body) => {
    const response = await fetch(baseUrl + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, data: response.status === 204 ? null : await response.json() };
  };
}

test("Tarifa pico, descubierto, clonación e historial", async (t) => {
  const request = await setup(t);
  assert.equal((await request("POST", "/validaciones", viaje)).status, 404);
  assert.equal((await request("POST", "/tarjetas", tarjeta)).status, 201);
  assert.equal((await request("POST", "/tarjetas", tarjeta)).status, 409);
  const pico = await request("POST", "/validaciones", viaje);
  assert.equal(pico.status, 200);
  assert.equal(pico.data.esHoraPico, true);
  assert.equal(pico.data.saldo, -200);
  const normal = await request("POST", "/validaciones", { ...viaje, timestamp: "2026-07-15T11:00:00Z" });
  assert.equal(normal.data.saldo, -1000);
  assert.equal(normal.data.esHoraPico, false);
  assert.equal((await request("POST", "/validaciones", { ...viaje, timestamp: "2026-07-15T11:10:00Z" })).status, 402);
  const clon = await request("POST", "/validaciones", { ...viaje, estacion: "TIGRE", timestamp: "2026-07-15T11:04:00Z" });
  assert.deepEqual(clon, { status: 403, data: { errorMsg: "Actividad sospechosa: tarjeta bloqueada" } });
  assert.equal((await request("POST", "/validaciones", viaje)).status, 403);
  const historial = await request("GET", "/tarjetas/123456789012/historial");
  assert.equal(historial.status, 200);
  assert.equal(historial.data.estado, "BLOQUEADA");
  assert.equal(historial.data.saldo, -1000);
  assert.equal(historial.data.viajes.length, 2);
  assert.equal(historial.data.viajes[0].timestamp, "2026-07-15T11:00:00Z");
  assert.equal((await request("POST", "/tarjetas", { ...tarjeta, numeroTarjeta: "abc" })).status, 400);
});
