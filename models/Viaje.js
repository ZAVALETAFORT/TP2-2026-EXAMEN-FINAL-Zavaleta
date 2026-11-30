// Calcula la tarifa usando la hora UTC del timestamp ISO.
export default class Viaje {
  constructor(data) {
    const hora = new Date(data.timestamp).getUTCHours();
    const esHoraPico = (hora >= 7 && hora < 10) || (hora >= 17 && hora < 20);
    Object.assign(this, data, { esHoraPico, montoCobrado: esHoraPico ? 1000 : 800 });
  }
}
