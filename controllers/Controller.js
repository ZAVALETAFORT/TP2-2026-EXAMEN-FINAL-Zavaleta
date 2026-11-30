// El controlador traduce HTTP; no conoce DAOs ni reglas de negocio.
export default class Controller {
  #useCases;
  constructor(useCases) {
    this.#useCases = useCases;
  }
  create = async (req, res) => {
    const { created, producto } = await this.#useCases.registrar(req.body);
    res.status(created ? 201 : 200).json(producto);
  };
  productos = async (req, res) => res.json(await this.#useCases.productos());
  alertas = async (req, res) => res.json(await this.#useCases.alertas());
}
