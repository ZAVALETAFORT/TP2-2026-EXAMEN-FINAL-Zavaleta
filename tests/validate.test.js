import test from "node:test";
import assert from "node:assert/strict";
import validate, { validateParams, validateQuery } from "../middlewares/validate.js";

const schema = data => ({ safeParse: () => ({ success: true, data }) });

test("valida y conserva los datos procesados", () => {
  const req = { body: {}, params: { id: "1" }, get query() { return { limit: "2" }; } };
  const next = error => assert.equal(error, undefined);
  validate(schema({ name: "A" }))(req, {}, next);
  validateParams(schema({ id: 1 }))(req, {}, next);
  validateQuery(schema({ limit: 2 }))(req, {}, next);
  assert.deepEqual(req.body, { name: "A" });
  assert.deepEqual(req.params, { id: 1 });
  assert.deepEqual(req.query, { limit: 2 });
});

test("rechaza datos inválidos con 400", () => {
  const invalid = { safeParse: () => ({ success: false, error: { issues: [{ message: "Inválido" }] } }) };
  let called = false;
  validate(invalid)({ body: {} }, {}, error => {
    called = true;
    assert.equal(error.statusCode, 400);
    assert.equal(error.message, "Inválido");
  });
  assert.equal(called, true);
});
