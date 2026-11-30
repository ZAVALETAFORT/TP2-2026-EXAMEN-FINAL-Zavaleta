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

test("Cuentas, atomicidad, fondos, fraude y concurrencia", async t => {
  const r=await setup(t);
  const a={alias:"juan.perez.mp",titular:"Juan",saldoInicial:1200000};
  const b={alias:"ana.garcia.mp",titular:"Ana",saldoInicial:0};
  assert.equal((await r("POST","/cuentas",{...a,saldoInicial:-1})).status,400);
  assert.equal((await r("POST","/cuentas",a)).status,201);
  assert.equal((await r("POST","/cuentas",a)).status,409);
  assert.equal((await r("POST","/cuentas",b)).status,201);
  const tr=(monto,aliasDestino=b.alias)=>r("POST","/transferencias",{aliasOrigen:a.alias,aliasDestino,monto});
  assert.equal((await tr(1,"no.existe")).status,404);
  assert.equal((await tr(1,a.alias)).status,400);
  assert.equal((await tr(1200001)).status,400);
  assert.equal((await tr(0)).status,400);
  assert.equal((await r("GET","/cuentas/"+a.alias)).data.saldo,1200000);
  assert.equal((await tr(500000)).data.estado,"CONFIRMADA");
  assert.equal((await tr(500001)).data.estado,"SOSPECHOSA");
  const race=await Promise.all([tr(150000),tr(150000)]);
  assert.deepEqual(race.map(x=>x.status).sort(),[201,400]);
  const saldoA=(await r("GET","/cuentas/"+a.alias)).data.saldo;
  const saldoB=(await r("GET","/cuentas/"+b.alias)).data.saldo;
  assert.equal(saldoA,49999); assert.equal(saldoA+saldoB,1200000);
  assert.equal((await r("GET","/auditoria/sospechosas")).data.length,1);
});
test("Ruta no solicitada devuelve 404 JSON", async t => {
  const request = await setup(t);
  const response = await request("GET", "/items");
  assert.deepEqual(response, { status: 404, data: { errorMsg: "Ruta inexistente" } });
});
