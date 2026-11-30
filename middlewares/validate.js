import AppError from "../errors/AppError.js";

// Valida los datos con Zod antes de llegar al controlador.
function validate(schema, target = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      return next(new AppError(result.error.issues[0].message, 400));
    }

    if (target === "body") {
      req.body = result.data;
    }
    if (target === "params") {
      Object.assign(req.params, result.data);
    }
    next();
  };
}

// Valido los parámetros de la URL.
const validateParams = (schema) => validate(schema, "params");

export { validateParams };

export default validate;
