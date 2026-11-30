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

test("Cupo, duplicidad, filtros, cancelación y entradas", async t => {
  const r = await setup(t);
  const data = { dni: "38456123", paciente: "Laura Gómez", especialidad: "CARDIOLOGIA", fecha: "2026-08-10" };
  assert.equal((await r("POST", "/turnos", { ...data, dni: "abc" })).status, 400);
  assert.equal((await r("POST", "/turnos", { ...data, fecha: "2026-02-30" })).status, 400);
  const first = await r("POST", "/turnos", data);
  assert.equal(first.status, 201);
  assert.equal(first.data.estado, "CONFIRMADO");
  assert.equal((await r("POST", "/turnos", data)).status, 409);
  const results = await Promise.all(["38456124","38456125","38456126"].map(dni => r("POST","/turnos",{ ...data,dni })));
  assert.deepEqual(results.map(x => x.status).sort(), [201,201,409]);
  assert.equal((await r("GET", "/turnos?especialidad=CARDIOLOGIA&fecha=2026-08-10")).data.length, 3);
  assert.equal((await r("GET", "/turnos?especialidad=PEDIATRIA")).data.length, 0);
  assert.equal((await r("DELETE", "/turnos/"+first.data.id)).status, 204);
  assert.deepEqual(await r("DELETE", "/turnos/"+first.data.id), {status:404,data:{errorMsg:"Turno no encontrado"}});
  assert.equal((await r("POST", "/turnos", data)).status, 201);
});
test("Ruta no solicitada devuelve 404 JSON", async t => {
  const request = await setup(t);
  const response = await request("GET", "/items");
  assert.deepEqual(response, { status: 404, data: { errorMsg: "Ruta inexistente" } });
});
