import test from "node:test";
import assert from "node:assert/strict";
import MemoryDao from "../dao/MemoryDao.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

test("CRUD y filtro sin alertas ni notificador", async () => {
  const dao = new MemoryDao();
  const item = await create({ name: "A", value: 10 }, dao);
  assert.deepEqual(await getAll(dao, { name: "a" }), [item]);
  assert.deepEqual(await getById(item.id, dao), item);
  assert.equal((await update(item.id, { value: 20 }, dao)).value, 20);
  assert.equal(await remove(item.id, dao), true);
  assert.equal(await getById(item.id, dao), null);
});
