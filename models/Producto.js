// El SKU identifica el producto; el movimiento no modifica su nombre existente.
export default class Producto {
  constructor({ sku, nombre, stockActual }) {
    Object.assign(this, { sku, nombre, stockActual });
  }
}
