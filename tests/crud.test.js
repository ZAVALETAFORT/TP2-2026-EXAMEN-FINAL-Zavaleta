import test from "node:test";
import assert from "node:assert/strict";
import MemoryDao from "../dao/MemoryDao.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

test("CRUD, alertas activas y notificación", async () => {
  const dao = new MemoryDao(), alerts = new MemoryDao(), messages = [];
  const notify = alert => messages.push(alert.alert);
  const item = await create({ name: "A", value: 40, limit: 35 }, dao, alerts, notify);
  assert.equal(item.alert, "Límite superado");
  assert.equal((await getAll(dao)).length, 1);
  assert.equal((await getById(item.id, dao)).value, 40);
  assert.equal((await update(item.id, { value: 41 }, dao, alerts, notify)).alert, item.alert);
  assert.equal((await getAll(alerts)).length, 1);
  assert.equal((await getById(item.id, alerts)).value, 41);
  assert.equal((await update(item.id, { value: 35 }, dao, alerts, notify)).alert, null);
  assert.deepEqual(await getAll(alerts), []);
  await update(item.id, { value: 36 }, dao, alerts, notify);
  assert.equal(await remove(item.id, dao, alerts), true);
  assert.deepEqual(await getAll(alerts), []);
  assert.equal(await getById(item.id, dao), null);
  assert.equal(messages.length, 3);
});
