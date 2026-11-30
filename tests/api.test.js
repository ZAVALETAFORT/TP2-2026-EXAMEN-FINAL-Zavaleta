import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";

// Datos de prueba: modificar según la consigna.
const lote = { codigoLote: "ART001", titulo: "Obra de arte", precioBase: 100 };
const puja = {"codigoLote":"ART001","postorEmail":"uno@test.com","montoOfertado":105};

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

test("Lotes, pujas, extensión e historial", async (t) => {
  const request = await setup(t);
  const fechaCierre = new Date(Date.now() + 60000).toISOString();
  assert.equal((await request("POST", "/lotes", { ...lote, fechaCierre: "2020-01-01T00:00:00Z" })).status, 400);
  assert.equal((await request("POST", "/lotes", { ...lote, fechaCierre })).status, 201);
  assert.equal((await request("POST", "/pujas", { ...puja, montoOfertado: 104 })).status, 400);
  const oferta = await request("POST", "/pujas", puja);
  assert.equal(oferta.status, 201);
  assert.equal(oferta.data.extensionTiempo, true);
  assert.equal(Date.parse(oferta.data.fechaCierre), Date.parse(fechaCierre) + 120000);
  assert.equal((await request("POST", "/pujas", { ...puja, montoOfertado: 120 })).status, 400);
  assert.equal((await request("POST", "/pujas", { ...puja, postorEmail: "dos@test.com", montoOfertado: 120 })).status, 201);
  const lista = await request("GET", "/lotes?estado=ACTIVA&sort=-ofertaActual");
  assert.equal(lista.status, 200);
  assert.equal(lista.data[0].ofertaActual, 120);
  const historial = await request("GET", "/lotes/ART001/pujas");
  assert.equal(historial.status, 200);
  assert.equal(historial.data.length, 2);
  assert.equal((await request("GET", "/lotes/NOEX01/pujas")).status, 404);
});
