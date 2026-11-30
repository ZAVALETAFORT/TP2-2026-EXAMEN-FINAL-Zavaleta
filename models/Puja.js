// El servidor asigna la fecha efectiva de la puja.
export default class Puja {
  constructor(data, timestamp) {
    Object.assign(this, data, { timestamp });
  }
}
