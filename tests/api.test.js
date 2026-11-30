import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";

// Datos de prueba: modificar según la consigna.
const curso = {"codigo":"TP2-01","nombre":"Taller de Programación 2","cupoMaximo":1,"turno":"NOCHE"};
const inscripcion = {"legajoAlumno":"12345678","emailAlumno":"alumno@test.com","codigoCurso":"TP2-01"};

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

test("Cursos, inscripción, cupo y superposición", async (t) => {
  const request = await setup(t);
  assert.equal((await request("POST", "/cursos", curso)).status, 201);
  assert.equal((await request("POST", "/cursos", curso)).status, 409);
  assert.equal((await request("POST", "/cursos", { ...curso, codigo: "TP2-02", cupoMaximo: 3 })).status, 201);
  const alta = await request("POST", "/inscripciones", inscripcion);
  assert.equal(alta.status, 201);
  assert.equal(alta.data.cursoCerrado, true);
  assert.equal((await request("POST", "/inscripciones", { ...inscripcion, codigoCurso: "TP2-02" })).status, 409);
  assert.equal((await request("POST", "/inscripciones", inscripcion)).status, 400);
  assert.equal((await request("POST", "/inscripciones", { ...inscripcion, codigoCurso: "NOEX01" })).status, 404);
  const consulta = await request("GET", "/cursos/TP2-01/inscriptos");
  assert.equal(consulta.status, 200);
  assert.equal(consulta.data.cuposRestantes, 0);
  assert.equal(consulta.data.estado, "CERRADO");
  assert.equal(consulta.data.inscriptos.length, 1);
  assert.equal((await request("POST", "/cursos", { ...curso, cupoMaximo: 0 })).status, 400);
});
