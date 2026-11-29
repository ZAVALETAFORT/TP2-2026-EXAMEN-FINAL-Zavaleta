import test from "node:test";
import assert from "node:assert/strict";
import MemoryDao from "../dao/MemoryDao.js";
import createEventBus from "../events/eventBus.js";
import EVENTS from "../events/eventNames.js";
import registerAlertListeners from "../alerts/registerAlertListeners.js";
import syncAlert from "../alerts/syncAlert.js";
import create from "../useCases/create.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

test("Alertas activas antes de responder y notificación independiente", async () => {
  const dao = new MemoryDao(), alerts = new MemoryDao(), events = createEventBus();
  const messages = [];
  registerAlertListeners(events, { notify: async message => messages.push(message) });
  const onChange = id => syncAlert(id, dao, alerts, alert => events.emit(EVENTS.ALERT_ACTIVE, alert));
  const item = await create({ name: "A", value: 40, limit: 35 }, dao, onChange);
  assert.equal((await alerts.getById(item.id)).alert, "Límite superado");
  await update(item.id, { value: 41 }, dao, onChange);
  assert.equal((await alerts.getAll()).length, 1);
  await update(item.id, { value: 35 }, dao, onChange);
  assert.deepEqual(await alerts.getAll(), []);
  await update(item.id, { value: 36 }, dao, onChange);
  await remove(item.id, dao, onChange);
  assert.deepEqual(await alerts.getAll(), []);
  assert.equal(messages.length, 3);
});
