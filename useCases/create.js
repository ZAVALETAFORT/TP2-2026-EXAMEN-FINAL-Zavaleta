import AppError from "../errors/AppError.js";
import Cuenta from "../models/Cuenta.js";

// El alias es único: save por sí solo permitiría sobrescribirlo.
export default async function create(data, cuentas) {
  if (await cuentas.getById(data.alias)) throw new AppError("El alias ya se encuentra en uso", 409);
  return cuentas.save(new Cuenta(data));
}
