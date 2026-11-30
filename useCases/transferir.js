import AppError from "../errors/AppError.js";
import Transferencia from "../models/Transferencia.js";

// Todas las comprobaciones preceden a la escritura conjunta de ambos saldos.
export default async function transferir(data, cuentas, auditoria, mail) {
  const origen = await cuentas.getById(data.aliasOrigen);
  const destino = await cuentas.getById(data.aliasDestino);
  if (!origen || !destino) throw new AppError("Cuenta origen o destino inexistente", 404);
  if (origen.alias === destino.alias) throw new AppError("Las cuentas deben ser distintas");
  if (origen.saldo < data.monto) throw new AppError("Saldo insuficiente");
  const saldoDestino = destino.saldo + data.monto;
  if (!Number.isFinite(saldoDestino)) throw new AppError("Saldo fuera del rango permitido");
  const transferencia = new Transferencia(data);
  await cuentas.replaceMany([
    { ...origen, saldo: origen.saldo - data.monto },
    { ...destino, saldo: saldoDestino }
  ]);
  if (transferencia.estado === "SOSPECHOSA") {
    await auditoria.save(transferencia);
    await mail.notify({ subject: "Transferencia sospechosa", body: origen.titular + " - " + transferencia.id });
  }
  return transferencia;
}
