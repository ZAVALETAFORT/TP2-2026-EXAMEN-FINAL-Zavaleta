import test from "node:test";
import assert from "node:assert/strict";
import MemoryDao from "../dao/MemoryDao.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

test("CRUD con DAO inyectado", async () => {
  const dao = new MemoryDao();
  assert.deepEqual(await getAll(dao), []);
  const item = await create({ name: "A", value: 10 }, dao);
  assert.deepEqual(item, { id: 1, name: "A", value: 10 });
  item.name = "No persistir";
  assert.deepEqual(await getById(1, dao), { id: 1, name: "A", value: 10 });
  assert.deepEqual(await update(1, { value: 20 }, dao), { id: 1, name: "A", value: 20 });
  assert.equal(await remove(1, dao), true);
  assert.equal(await getById(1, dao), null);
  assert.equal(await update(1, { name: "C" }, dao), null);
  assert.equal(await remove(1, dao), false);
  assert.equal((await create({ name: "D", value: 30 }, dao)).id, 2);
});

test("DAO aislado y sin referencias compartidas", async () => {
  const dao = new MemoryDao();
  const data = { values: [1] };
  await dao.save(data);
  data.values.push(2);
  const items = await dao.getAll();
  items[0].values.push(3);
  assert.deepEqual(await dao.getById(1), { id: 1, values: [1] });
  assert.deepEqual(await dao.update(1, { id: 9, name: "A" }), { id: 1, values: [1], name: "A" });
  assert.deepEqual(await new MemoryDao().getAll(), []);
});
