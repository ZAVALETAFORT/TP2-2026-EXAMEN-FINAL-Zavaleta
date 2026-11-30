import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";
import notFound from "../middlewares/notFound.js";

// Servidor aislado por prueba, puerto asignado por el sistema.
async function setup(t) {
  const app = express();
  app.use(express.json());
  app.use(buildContainer());
  app.use(notFound);
  app.use(errorHandler);
  const server = await new Promise(resolve => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });
  t.after(() => new Promise(resolve => server.close(resolve)));
  return async (method, path, body) => {
    const response = await fetch("http://127.0.0.1:" + server.address().port + path, {
      method, headers: { "Content-Type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
    return { status: response.status, data: response.status === 204 ? null : await response.json() };
  };
}

test("Alta, stock, límites, alertas históricas y concurrencia", async t => {
  const r = await setup(t);
  const ingreso = { sku:"PRD99A", nombre:"Teclado", tipo:"INGRESO", cantidad:10 };
  assert.equal((await r("POST","/movimientos",{...ingreso,sku:"prd99a"})).status,400);
  assert.equal((await r("POST","/movimientos",{...ingreso,nombre:undefined})).status,400);
  assert.equal((await r("POST","/movimientos",{sku:"PRD99A",tipo:"EGRESO",cantidad:1})).status,404);
  assert.equal((await r("POST","/movimientos",ingreso)).status,201);
  const egreso = cantidad => r("POST","/movimientos",{sku:"PRD99A",tipo:"EGRESO",cantidad});
  assert.equal((await egreso(11)).status,400);
  assert.equal((await egreso(5)).data.alertaReposicion,null);
  assert.equal((await egreso(1)).data.alertaReposicion,"STOCK CRITICO: Menos de 5 unidades");
  const race = await Promise.all([egreso(3),egreso(3)]);
  assert.deepEqual(race.map(x=>x.status).sort(),[200,400]);
  assert.equal((await r("GET","/productos")).data[0].stockActual,1);
  assert.equal((await r("POST","/movimientos",{sku:"PRD99A",tipo:"INGRESO",cantidad:10})).status,200);
  assert.equal((await r("GET","/alertas-stock")).data.length,2);
});
test("Ruta no solicitada devuelve 404 JSON", async t => {
  const request = await setup(t);
  const response = await request("GET", "/items");
  assert.deepEqual(response, { status: 404, data: { errorMsg: "Ruta inexistente" } });
});
