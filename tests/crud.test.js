import test from "node:test";
import assert from "node:assert/strict";
import MemoryDao from "../dao/MemoryDao.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

test("CRUD y regla de alerta", async () => {
  const dao = new MemoryDao();
  const item = await create({ name: "Ejemplo", value: 40, limit: 35 }, dao);
  assert.equal(item.alert, "Límite superado");
  assert.deepEqual(await getAll(dao), [item]);
  assert.deepEqual(await getById(item.id, dao), item);
  assert.equal((await update(item.id, { value: 35 }, dao)).alert, null);
  assert.equal((await update(item.id, { value: 36 }, dao)).alert, "Límite superado");
  assert.equal(await remove(item.id, dao), true);
  assert.equal(await getById(item.id, dao), null);
});
