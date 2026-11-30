import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import buildUseCases from "../factories/useCasesFactory.js";

// El container conecta el router con el controlador ya ensamblado.
export default function buildContainer() {
  return createRoutes(new Controller(buildUseCases()));
}
