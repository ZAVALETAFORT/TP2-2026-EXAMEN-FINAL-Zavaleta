import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";

// Datos de prueba: modificar según la consigna.
const pedido = {"trackingCode":"TRK0000001","zonaDestino":"CABA","pesoKg":40,"clienteEmail":"cliente@test.com"};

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

test("Asignación, carga y entrega", async (t) => {
  const request = await setup(t);
  const alta = await request("POST", "/pedidos", pedido);
  assert.equal(alta.status, 201);
  assert.equal(alta.data.repartidorAsignadoDni, "11111111");
  assert.equal((await request("POST", "/pedidos", pedido)).status, 409);
  for (const trackingCode of ["TRK0000002", "TRK0000003"]) {
    assert.equal((await request("POST", "/pedidos", { ...pedido, trackingCode })).status, 201);
  }
  assert.equal((await request("POST", "/pedidos", { ...pedido, trackingCode: "TRK0000004" })).status, 409);
  const ocupados = await request("GET", "/repartidores?zona=CABA&disponible=false");
  assert.equal(ocupados.status, 200);
  assert.equal(ocupados.data[0].pedidosActivos, 3);
  const entrega = await request("PATCH", "/pedidos/TRK0000001/entregar");
  assert.equal(entrega.data.estado, "ENTREGADO");
  assert.equal(entrega.status, 200);
  assert.equal((await request("PATCH", "/pedidos/TRK0000001/entregar")).status, 400);
  assert.equal((await request("PATCH", "/pedidos/NOEXISTE01/entregar")).status, 404);
  const nuevo = await request("POST", "/pedidos", { ...pedido, pesoKg: 10, trackingCode: "TRK0000005" });
  assert.equal(nuevo.data.repartidorAsignadoDni, "22222222");
  assert.equal((await request("GET", "/repartidores?disponible=quizas")).status, 400);
});
