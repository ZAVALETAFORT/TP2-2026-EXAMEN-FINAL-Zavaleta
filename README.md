# API REST

Template de Node.js, Express y Zod con CRUD en memoria. Sin base de datos, autenticación ni servicios externos.

## Ejecutar

Node.js 22.9 o superior.

```bash
npm ci
npm start
```

Servidor: http://localhost:8080. Cambiar el puerto en `.env` si hace falta (ver `.env.example`). `npm run dev` reinicia al guardar y `npm test` ejecuta la prueba del CRUD. Probar los endpoints con `requests.http` o Postman.

## Arquitectura

Ruta → validación → controlador → caso de uso → DAO.

- `index.js`: configura y levanta Express.
- `config/`: puerto.
- `container/`: inyecta el DAO en los casos de uso y registra las rutas.
- `routes/`, `controllers/`: endpoints y respuestas HTTP.
- `useCases/`: una operación por archivo.
- `models/`: entidades y reglas de negocio.
- `schemas/`, `middlewares/`: validación de datos y errores.
- `dao/`: persistencia en RAM.

## CRUD de referencia

| Método | Ruta | HTTP |
| --- | --- | --- |
| GET | /items | 200 |
| GET | /items/:id | 200 |
| POST | /items | 201 |
| PUT | /items/:id | 200 |
| DELETE | /items/:id | 204 |

Ejemplo de entrada: `{"name":"Ejemplo","value":40,"limit":35}`.
El modelo calcula `alert` si el valor supera el límite; al actualizar se recalcula, incluso cuando vuelve a la normalidad. El DAO asigna el ID numérico. PUT admite cambios parciales. Los errores devuelven `{"errorMsg":"..."}` y su estado HTTP. Los datos se pierden al reiniciar.

## Adaptar a la consigna

1. Modificar los atributos del modelo y su schema. Zod permite validar texto, números, enums, formatos y fechas sin cambiar el middleware.
2. Ajustar las reglas en el modelo y casos de uso. Si se recibe un ID propio, adaptar el schema y el DAO para conservarlo; si POST crea o actualiza, resolverlo en su caso de uso.
3. Ajustar el controlador, rutas y container. Si piden alertas, evaluar las condiciones en el modelo, almacenar las activas según el enunciado y agregar el caso de uso de consulta. No agregar correo si no corresponde.
4. Eliminar operaciones no solicitadas de rutas, controlador, container, casos de uso, DAO (si queda sin uso), tests y documentación. No dejar código comentado.

## Entrega

Comprobar los endpoints y sus respuestas, ejecutar `npm test`, actualizar este README y `requests.http`. Revisar `git status` y `git ls-files`: no subir `.env`, secretos ni `node_modules/`. Entregar solo lo pedido mediante la URL pública del repositorio.
