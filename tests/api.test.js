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

test("Umbrales, historial, última lectura y validaciones", async t => {
  const r = await setup(t);
  const data={patente:"AE452KL",velocidad:110,combustible:15,timestamp:"2026-07-15T14:20:00Z"};
  assert.equal((await r("GET","/vehiculos/AE452KL/incidentes")).status,404);
  assert.equal((await r("POST","/telemetria",{...data,combustible:101})).status,400);
  assert.equal((await r("POST","/telemetria",{...data,velocidad:-1})).status,400);
  assert.equal((await r("POST","/telemetria",{...data,timestamp:"ayer"})).status,400);
  assert.deepEqual((await r("POST","/telemetria",data)).data.incidentes,[]);
  assert.deepEqual((await r("GET","/vehiculos/AE452KL/incidentes")).data,[]);
  const both=await r("POST","/telemetria",{...data,velocidad:111,combustible:14});
  assert.equal(both.status,200);
  assert.deepEqual(both.data.incidentes,["EXCESO DE VELOCIDAD","COMBUSTIBLE BAJO"]);
  await r("POST","/telemetria",{...data,velocidad:70,combustible:0});
  await r("POST","/telemetria",{...data,velocidad:90,combustible:100});
  const vehicles=(await r("GET","/vehiculos")).data;
  assert.equal(vehicles.length,1); assert.equal(vehicles[0].velocidad,90);
  assert.equal((await r("GET","/vehiculos/AE452KL/incidentes")).data.length,3);
});
test("Ruta no solicitada devuelve 404 JSON", async t => {
  const request = await setup(t);
  const response = await request("GET", "/items");
  assert.deepEqual(response, { status: 404, data: { errorMsg: "Ruta inexistente" } });
});
