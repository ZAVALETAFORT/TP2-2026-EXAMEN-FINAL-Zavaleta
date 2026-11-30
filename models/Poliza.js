// Calcula la prima con el plan y el recargo de marca.
export default class Poliza {
  constructor(data, cotizacionDolar) {
    const tasa = data.plan === "BASICO" ? 0.03 : 0.055;
    const recargo = data.marca === "APPLE" ? 1.1 : 1;
    const prima = data.valorEquipoUsd * tasa * recargo;
    Object.assign(this, data, {
      cotizacionDolar,
      primaMensualUsd: Number(prima.toFixed(2)),
      primaMensualArs: Number((prima * cotizacionDolar).toFixed(2)),
      estado: "VIGENTE",
    });
  }
}
