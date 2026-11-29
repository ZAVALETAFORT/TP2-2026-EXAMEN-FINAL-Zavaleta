import test from "node:test";
import assert from "node:assert/strict";
import MemoryDao from "../dao/MemoryDao.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

test("CRUD independiente, filtros e IDs", async () => {
  const dao = new MemoryDao();
  const item = await create({ name: "B", value: 10 }, dao);
  await create({ id: "ABC12345", name: "A" }, dao);
  assert.deepEqual((await getAll(dao, { sort: "name" })).map(i => i.name), ["A", "B"]);
  assert.deepEqual(await getAll(dao, { name: "b" }), [item]);
  assert.deepEqual(await getById(item.id, dao), item);
  assert.equal((await update(item.id, { value: 20 }, dao)).value, 20);
  assert.equal(await update(999, {}, dao), null);
  assert.equal(await remove(item.id, dao), true);
  assert.equal(await remove(item.id, dao), false);
  assert.equal(await getById(item.id, dao), null);
  assert.equal((await getById("ABC12345", dao)).name, "A");
  assert.deepEqual(await new MemoryDao().getAll(), []);
});
