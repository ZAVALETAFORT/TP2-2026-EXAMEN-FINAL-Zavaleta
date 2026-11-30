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

test("Prioridad, filtros, estados terminales y validaciones", async t => {
  const r=await setup(t);
  const d={clienteEmail:"soporte@empresa.com",categoria:"SOFTWARE",descripcion:"Falla de aplicación",usuariosAfectados:9};
  assert.equal((await r("POST","/tickets",{...d,clienteEmail:"incorrecto"})).status,400);
  assert.equal((await r("POST","/tickets",{...d,usuariosAfectados:0})).status,400);
  assert.equal((await r("POST","/tickets",{...d,descripcion:"corta"})).status,400);
  for(const [n,prioridad] of [[9,"NORMAL"],[10,"ALTA"],[49,"ALTA"],[50,"CRITICA"]]){
    const result=await r("POST","/tickets",{...d,usuariosAfectados:n});
    assert.equal(result.status,201); assert.equal(result.data.prioridad,prioridad);
  }
  const ticket=(await r("POST","/tickets",{...d,categoria:"INFRAESTRUCTURA",usuariosAfectados:1})).data;
  assert.equal(ticket.prioridad,"CRITICA"); assert.equal(ticket.estado,"ABIERTO");
  assert.equal((await r("GET","/tickets?prioridad=CRITICA&estado=ABIERTO")).data.length,2);
  const path="/tickets/"+ticket.id;
  assert.equal((await r("PATCH",path,{estado:"ABIERTO"})).status,400);
  assert.equal((await r("PATCH","/tickets/no-existe",{estado:"RESUELTO"})).status,404);
  assert.equal((await r("PATCH",path,{estado:"EN_PROGRESO"})).data.estado,"EN_PROGRESO");
  assert.equal((await r("PATCH",path,{estado:"RESUELTO"})).data.estado,"RESUELTO");
  assert.deepEqual(await r("PATCH",path,{estado:"EN_PROGRESO"}),{status:400,data:{errorMsg:"El ticket ya se encuentra resuelto"}});
  assert.equal((await r("GET","/tickets?prioridad=CRITICA&estado=ABIERTO")).data.length,1);
});
test("Ruta no solicitada devuelve 404 JSON", async t => {
  const request = await setup(t);
  const response = await request("GET", "/items");
  assert.deepEqual(response, { status: 404, data: { errorMsg: "Ruta inexistente" } });
});
