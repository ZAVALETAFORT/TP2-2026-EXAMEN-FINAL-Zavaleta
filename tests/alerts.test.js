import test from "node:test";
import assert from "node:assert/strict";
import MemoryDao from "../dao/MemoryDao.js";
import createEventBus from "../events/eventBus.js";
import registerAlertListeners from "../alerts/registerAlertListeners.js";
import create from "../useCases/create.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

test("Alertas activas y notificación desacoplada", async () => {
  const dao = new MemoryDao(), alertsDao = new MemoryDao(), events = createEventBus();
  const messages = [];
  registerAlertListeners(events, alertsDao, { notify: async message => messages.push(message) });
  const item = await create({ name: "A", value: 40, limit: 35 }, dao, events);
  assert.equal((await alertsDao.getById(item.id)).alert, "Límite superado");
  await update(item.id, { value: 41 }, dao, events);
  assert.equal((await alertsDao.getAll()).length, 1);
  await update(item.id, { value: 35 }, dao, events);
  assert.deepEqual(await alertsDao.getAll(), []);
  await update(item.id, { value: 36 }, dao, events);
  await remove(item.id, dao, events);
  assert.deepEqual(await alertsDao.getAll(), []);
  assert.equal(messages.length, 3);
});
