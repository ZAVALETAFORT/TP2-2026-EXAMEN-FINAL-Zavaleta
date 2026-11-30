import AppError from "../errors/AppError.js";

// La existencia de la cuenta es parte de la operación de consulta.
export default async function getById(alias, cuentas) {
  const cuenta = await cuentas.getById(alias);
  if (!cuenta) throw new AppError("Cuenta no encontrada", 404);
  return cuenta;
}
