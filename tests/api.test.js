import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";

// Datos de prueba: modificar según la consigna.
const poliza = {"imei":"123456789012345","titularDni":"12345678","titularEmail":"titular@test.com","marca":"APPLE","valorEquipoUsd":1000,"plan":"PREMIUM"};
const cotizacion = async () => 1000;

// Inicia una API independiente, sin ocupar el puerto de desarrollo.
async function setup(t, options) {
  const app = express();
  app.use(express.json());
  app.use(buildContainer(options));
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

test("Emisión, prima, paginación y baja lógica", async (t) => {
  const request = await setup(t, { cotizacion });
  const alta = await request("POST", "/polizas", poliza);
  assert.equal(alta.status, 201);
  assert.equal(alta.data.primaMensualUsd, 60.5);
  assert.equal(alta.data.primaMensualArs, 60500);
  assert.equal((await request("POST", "/polizas", poliza)).status, 409);
  assert.equal((await request("POST", "/polizas", { ...poliza, imei: "123456789012346", marca: "SAMSUNG", plan: "BASICO" })).status, 201);
  const lista = await request("GET", "/polizas?page=1&limit=1&sort=-primaMensualArs");
  assert.equal(lista.status, 200);
  assert.equal(lista.data.total, 2);
  assert.equal(lista.data.polizas.length, 1);
  assert.equal(lista.data.polizas[0].imei, poliza.imei);
  const baja = await request("DELETE", "/polizas/" + poliza.imei);
  assert.equal(baja.status, 200);
  assert.equal(baja.data.estado, "ANULADA");
  assert.equal((await request("DELETE", "/polizas/" + poliza.imei)).status, 404);
  assert.equal((await request("POST", "/polizas", poliza)).status, 201);
  assert.equal((await request("GET", "/polizas?page=0")).status, 400);
});

test("Cotización externa fallida no persiste póliza", async (t) => {
  const request = await setup(t, { cotizacion: async () => { throw new Error("Sin conexión"); } });
  const error = await request("POST", "/polizas", poliza);
  assert.deepEqual(error, { status: 502, data: { errorMsg: "Error al obtener cotización externa" } });
  assert.equal((await request("GET", "/polizas")).data.total, 0);
});
