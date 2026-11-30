// La consulta se reutiliza con el DAO de productos o de alertas.
export default async function getAll(dao) {
  return dao.getAll();
}
