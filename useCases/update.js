export default async function update(id, changes, dao) {
  return dao.update(id, changes);
}
