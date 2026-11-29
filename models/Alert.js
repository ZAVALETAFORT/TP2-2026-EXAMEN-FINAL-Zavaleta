// Alerta activa asociada al identificador del recurso.
export default class Alert {
  constructor(item, message) {
    this.id = item.id;
    this.name = item.name;
    this.value = item.value;
    this.limit = item.limit;
    this.alert = message;
  }
}
