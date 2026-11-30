import AppError from "../errors/AppError.js";

// Esta API solo valida cuerpos de solicitudes.
export default function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return next(new AppError(result.error.issues[0].message));
    req.body = result.data;
    next();
  };
}
